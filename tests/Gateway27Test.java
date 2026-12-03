package cn.local.notebook;
import com.sun.net.httpserver.HttpServer;
import java.net.*;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;
public class Gateway27Test {
 static void check(boolean b){if(!b)throw new AssertionError();}
 public static void main(String[] argv)throws Exception{
  HttpServer server=HttpServer.create(new InetSocketAddress("127.0.0.1",0),0);
  var released=new java.util.concurrent.CountDownLatch(1);
  server.setExecutor(command->{Thread thread=new Thread(command);thread.setDaemon(true);thread.start();});
  server.createContext("/",e->{int code=200;String result;
   try{
    boolean auth="Bearer demo".equals(e.getRequestHeaders().getFirst("Authorization"));
    check("Shiti-Test".equals(e.getRequestHeaders().getFirst("User-Agent")));
    String path=e.getRequestURI().getPath();
    switch(path){
     case "/json/v1/chat/completions":case "/json/v1/responses":
      e.getResponseHeaders().set("Content-Type","application/json");e.sendResponseHeaders(200,0);
      String value="答案：{2} \" [例]";
      JSONObject answer=new JSONObject().put("content",value);
      String payload=path.endsWith("/responses")?new JSONObject().put("output_text",value).toString():new JSONObject().put("choices",new org.json.JSONArray().put(new JSONObject().put("message",answer))).toString();
      try(var out=e.getResponseBody()){byte[] bytes=payload.getBytes(StandardCharsets.UTF_8);out.write(bytes,0,bytes.length-1);out.flush();out.write(bytes,bytes.length-1,1);out.flush();try{released.await(8,java.util.concurrent.TimeUnit.SECONDS);}catch(InterruptedException err){Thread.currentThread().interrupt();}}return;
     case "/stream/v1/chat/completions":case "/stream/v1/responses":
      e.getResponseHeaders().set("Content-Type","text/event-stream");e.sendResponseHeaders(200,0);
      String packet=path.endsWith("/responses")?"data: {\"type\":\"response.completed\",\"response\":{\"output_text\":\"答复\"}}\r\n\r\n":"data: {\"choices\":[{\"delta\":{\"content\":\"答复\"}}]}\n\ndata: [DONE]\n\n";
      try(var out=e.getResponseBody()){out.write(packet.getBytes(StandardCharsets.UTF_8));out.flush();try{released.await(8,java.util.concurrent.TimeUnit.SECONDS);}catch(InterruptedException err){Thread.currentThread().interrupt();}}return;
     case "/v1/models":check(!auth&&e.getRequestHeaders().getFirst("Authorization")==null);result="{\"data\":[{\"id\":\"test\"}]}";break;
     case "/v1/chat/completions":case "/custom/chat/completions":
      check(e.getRequestHeaders().getFirst("Authorization")==null);check(new JSONObject(new String(e.getRequestBody().readAllBytes(),StandardCharsets.UTF_8)).getJSONArray("messages").getJSONObject(1).getString("content").equals("1+1"));
      result="{\"choices\":[{\"message\":{\"content\":\"答案：2\"}}]}";break;
     case "/v1/responses":check(auth);check(new JSONObject(new String(e.getRequestBody().readAllBytes(),StandardCharsets.UTF_8)).getString("input").equals("1+1"));
      result="{\"output\":[{\"type\":\"reasoning\"},{\"type\":\"message\",\"content\":[{\"type\":\"output_text\",\"text\":\"答案：2\"},{\"type\":\"output_text\",\"text\":\"分步解析\"}]}]}";break;
     case "/protected/v1/responses":code=401;result="{}";break;
     default:throw new AssertionError(path);
    }
   }catch(Throwable err){err.printStackTrace();code=500;result="{}";}
   byte[] b=result.getBytes(StandardCharsets.UTF_8);e.sendResponseHeaders(code,b.length);try(var out=e.getResponseBody()){out.write(b);}
  });server.start();
  try{
   String root="http://127.0.0.1:"+server.getAddress().getPort();
   JSONObject o=new JSONObject().put("url",root).put("model","test").put("ua","Shiti-Test").put("proxy","direct");
   check(Gateway25.models(o,"").getJSONObject(0).getString("id").equals("test"));
   check(Gateway25.solve(o,"","1+1").equals("答案：2"));
   o.put("url",root+"/v1/").put("api","responses");check(Gateway25.solve(o,"demo","1+1").equals("答案：2\n分步解析"));
   o.put("url",root+"/protected");try{Gateway25.solve(o,"","1+1");throw new AssertionError();}catch(Gateway25.Problem p){check(p.getMessage().contains("拒绝匿名解析题干"));}
   o.put("url",root+"/custom").put("autoV1",false).put("api","chat");check(Gateway25.solve(o,"","1+1").equals("答案：2"));
   o.put("url","http://localhost").put("autoV1",true).put("proxy","http").put("host","127.0.0.1").put("port",String.valueOf(server.getAddress().getPort()));check(Gateway25.models(o,"").getJSONObject(0).getString("id").equals("test"));
   check(Gateway25.decodeAnswer("data: {\"choices\":[{\"delta\":{\"content\":\"答案\"}}]}\n\ndata: {\"choices\":[{\"delta\":{\"content\":\"：2\"}}]}\n\ndata: [DONE]\n",false).equals("答案：2"));
   check(Gateway25.decodeAnswer("event: response.output_text.delta\ndata: {\"type\":\"response.output_text.delta\",\"delta\":\"答案：2\"}\n\n",true).equals("答案：2"));
   check(Gateway25.waitMillis(new JSONObject())==300000);
   check(Gateway25.waitMillis(new JSONObject().put("waitMinutes",10))==600000);
   check(Gateway25.waitMillis(new JSONObject().put("waitMinutes",99))==300000);
   JSONObject meta=Gateway25.modelMetadata(new JSONObject("{\"rate\":\"0.50\",\"supports_vision\":true,\"supports_audio\":false,\"supports_tools\":true,\"supports_reasoning\":true,\"capabilities\":[\"vision\"],\"input_modalities\":[\"image\"]}"),"vision");
   check(meta.getString("ratio").equals("0.50"));check(meta.getJSONArray("types").toString().equals("[\"看图\",\"工具调用\",\"推理\",\"输入：image\"]"));
   JSONObject pricingOnly=Gateway25.modelMetadata(new JSONObject("{\"pricing\":{\"input\":1}}"),"other");check(!pricingOnly.has("ratio")&&pricingOnly.getJSONArray("types").length()==0);
   JSONObject nested=Gateway25.modelMetadata(new JSONObject("{\"metadata\":{\"rate\":\"0.25×\",\"supports_vision\":1,\"capabilities\":{\"reasoning\":true,\"audio\":false}}}"),"nested");
   check(nested.getString("ratio").equals("0.25"));check(nested.getJSONArray("types").toString().equals("[\"看图\",\"推理\"]"));
   JSONObject sale=Gateway25.modelMetadata(new JSONObject("{\"rate\":\"1.50\",\"rateDiscount\":\"0.25\",\"rateDiscountTag\":\"限时活动\"}"),"sale");
   check(sale.getString("ratio").equals("1.50")&&sale.getString("rateDiscount").equals("0.25")&&sale.getString("rateDiscountTag").equals("限时活动"));
   check(!meta.has("rateDiscount")&&!meta.has("rateDiscountTag"));
   o.put("url",root+"/stream").put("proxy","direct");
   long start=System.nanoTime();
   try{for(String api:new String[]{"chat","responses"})check(Gateway25.solve(o.put("api",api),"","1+1").equals("答复"));o.put("url",root+"/json");for(String api:new String[]{"chat","responses"})check(Gateway25.solve(o.put("api",api),"","1+1").equals("答案：{2} \" [例]"));check((System.nanoTime()-start)/1000000<5000);}finally{released.countDown();}
   System.out.println("Gateway Java loopback, SSE and model metadata passed");
  }finally{server.stop(0);}
 }
}
