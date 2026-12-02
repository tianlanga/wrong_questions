package cn.local.notebook;

import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import org.json.*;

final class Gateway25 {
    static final class Problem extends IOException { Problem(String text){super(text);} }
    static HttpURLConnection connect(JSONObject options,String suffix,String key) throws IOException {
        String root=options.optString("url").trim().replaceAll("/+$","");
        URL base;
        try { base=new URL(root); } catch(MalformedURLException e){throw new Problem("网关地址格式不正确，请检查 Base URL。");}
        if(base.getHost().isEmpty()||base.getUserInfo()!=null||base.getQuery()!=null||base.getRef()!=null||
            !(base.getProtocol().equals("https")||(base.getProtocol().equals("http")&&Arrays.asList("localhost","127.0.0.1").contains(base.getHost()))))
            throw new Problem("网关地址不受支持，请使用 HTTPS Base URL。");
        String path=base.getPath();
        if(path.matches("(?i).*/(?:models|responses|chat/completions)$"))throw new Problem("请填写 Base URL，不要带接口路径。");
        if(options.optBoolean("autoV1",true)&&!path.matches("(?i).*/v[0-9]+[a-z0-9.-]*(?:/.*)?"))root+="/v1";
        URL target=new URL(root+suffix);
        String mode=options.optString("proxy","system");
        Proxy proxy=null;
        if(mode.equals("direct"))proxy=Proxy.NO_PROXY;
        else if(mode.equals("http")||mode.equals("socks")){
            String host=options.optString("host").trim();int port=options.optInt("port",0);
            if(host.isEmpty()||!host.matches("[^\\s/?#@]+")||port<1||port>65535)throw new Problem("代理主机或端口无效，请检查网络代理设置。");
            proxy=new Proxy(mode.equals("http")?Proxy.Type.HTTP:Proxy.Type.SOCKS,InetSocketAddress.createUnresolved(host,port));
        }else if(!mode.equals("system"))throw new Problem("代理方式无效，请重新选择。");
        String ua=options.optString("ua").trim();if(!ua.isEmpty()&&!ua.matches("[ -~]{1,512}"))throw new Problem("User-Agent 格式不正确。");
        HttpURLConnection c=(HttpURLConnection)(proxy==null?target.openConnection():target.openConnection(proxy));
        if(!ua.isEmpty())c.setRequestProperty("User-Agent",ua);
        c.setInstanceFollowRedirects(false);c.setConnectTimeout(15000);c.setReadTimeout(90000);
        if(!key.isEmpty())c.setRequestProperty("Authorization","Bearer "+key);c.setRequestProperty("Accept","application/json");return c;
    }
    static JSONObject read(HttpURLConnection c,boolean models,boolean hasKey) throws Exception {
        int status=c.getResponseCode();
        if(status==401||status==403){
            if(!hasKey)throw new Problem("网关拒绝匿名"+(models?"读取模型列表":"解析题干")+"（HTTP "+status+"）。请检查网关是否允许匿名访问，或填写 Key 后重试。");
            if(status==401)throw new Problem("网关拒绝了 Key（HTTP 401），请检查 Key 是否正确或已过期。");
            throw new Problem("网关拒绝访问（HTTP 403），请检查此 Key 的权限。");
        }
        if(status==404)throw new Problem(models?"该网关的 /models 不可用（HTTP 404）。请检查 Base URL；若网关不提供列表，可手动填模型名。":"解析接口或所选模型不存在（HTTP 404），请检查 Base URL 或重新选择模型。");
        if(status==407)throw new Problem("代理要求身份验证（HTTP 407），请使用无需认证的代理或切换代理方式。");
        if(status==429)throw new Problem("网关请求受限（HTTP 429），请稍后再试或检查额度。");
        if(status>=300&&status<400)throw new Problem("网关要求跳转。为保护 Key，请直接填写最终 Base URL。");
        if(status>=500)throw new Problem("网关服务暂时异常（HTTP "+status+"），请稍后重试。");
        if(status<200||status>=300)throw new Problem((models?"模型列表请求":"题干解析请求")+"被网关拒绝（HTTP "+status+"）。");
        try(InputStream in=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
            byte[] b=new byte[8192];int n;while((n=in.read(b))!=-1){if(out.size()+n>4000000)throw new Problem("网关返回内容过大，请检查接口。");out.write(b,0,n);}return new JSONObject(out.toString("UTF-8"));
        }
    }
    static String describe(Exception e,boolean models){
        if(e instanceof Problem)return e.getMessage();
        if(e instanceof SocketTimeoutException)return "网关响应超时，请检查网络后重试。";
        if(e instanceof UnknownHostException)return "找不到网关主机，请检查 Base URL 的域名。";
        if(e instanceof javax.net.ssl.SSLException)return "网关 HTTPS 连接失败，请检查证书或网络。";
        if(e instanceof JSONException)return models?"网关没有返回兼容的模型列表，可手动填写模型名。":"网关没有返回兼容的解析内容，请检查模型是否支持文本对话。";
        return "无法连接网关，请检查网络和网关服务状态。";
    }
    static JSONArray models(JSONObject options,String key) throws Exception {
        HttpURLConnection c=connect(options,"/models",key);
        try{JSONArray data=read(c,true,!key.isEmpty()).getJSONArray("data");Set<String> ids=new TreeSet<>();for(int i=0;i<data.length();i++){JSONObject item=data.optJSONObject(i);if(item==null)continue;String id=item.optString("id").trim();if(!id.isEmpty())ids.add(id);}if(ids.isEmpty())throw new Problem("网关没有返回可选模型，请检查 Key 的模型权限，或手动填写模型名。");return new JSONArray(ids);}finally{c.disconnect();}
    }
    static final String INSTRUCTIONS="为初中生给出答案和分步解析。纯文本排版。若缺少题图或疑似错字请明确说明，不要猜。";
    static String solve(JSONObject options,String key,String text) throws Exception {
        boolean responses="responses".equals(options.optString("api"));
        HttpURLConnection c=connect(options,responses?"/responses":"/chat/completions",key);
        try{
            c.setRequestMethod("POST");c.setDoOutput(true);c.setRequestProperty("Content-Type","application/json");
            JSONObject body=new JSONObject().put("model",options.getString("model")).put("stream",false);
            if(responses)body.put("instructions",INSTRUCTIONS).put("input",text);
            else body.put("messages",new JSONArray().put(new JSONObject().put("role","system").put("content",INSTRUCTIONS)).put(new JSONObject().put("role","user").put("content",text)));
            try(OutputStream out=c.getOutputStream()){out.write(body.toString().getBytes(StandardCharsets.UTF_8));}
            JSONObject result=read(c,false,!key.isEmpty());
            if(result.optJSONObject("error")!=null)throw new Problem("网关返回了解析错误，请检查模型是否支持所选接口。");
            String answer=extract(result,responses);
            if(answer.trim().isEmpty())throw new Problem("网关没有返回可写入的答案，请确认所选接口和模型是否匹配。");
            return answer;
        }finally{c.disconnect();}
    }
    static String extract(JSONObject result,boolean responses) throws JSONException {
        StringBuilder text=new StringBuilder();
        if(responses){
            String direct=result.optString("output_text","");if(!result.isNull("output_text")&&!direct.trim().isEmpty())return direct;
            JSONArray output=result.optJSONArray("output");
            if(output!=null)for(int i=0;i<output.length();i++){
                JSONObject item=output.optJSONObject(i);
                if(item!=null&&"message".equals(item.optString("type")))appendParts(text,item.optJSONArray("content"));
            }
        }else{
            JSONArray choices=result.optJSONArray("choices");
            if(choices!=null&&choices.length()>0){
                JSONObject message=choices.getJSONObject(0).optJSONObject("message");
                if(message!=null){Object content=message.opt("content");if(content instanceof String)return (String)content;if(content instanceof JSONArray)appendParts(text,(JSONArray)content);}
            }
        }
        return text.toString();
    }
    static void appendParts(StringBuilder out,JSONArray parts){
        if(parts!=null)for(int i=0;i<parts.length();i++){
            JSONObject part=parts.optJSONObject(i);if(part==null)continue;
            String type=part.optString("type");
            if(("output_text".equals(type)||"text".equals(type))&&part.opt("text") instanceof String){if(out.length()>0)out.append('\n');out.append(part.optString("text"));}
        }
    }
}
