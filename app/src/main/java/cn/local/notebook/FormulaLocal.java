package cn.local.notebook;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.util.Base64;
import java.io.*;
import java.util.Iterator;
import java.util.Scanner;
import org.json.JSONObject;

final class FormulaLocal {
    static File model(Book b,String name) throws Exception {
        File f=new File(b.getCacheDir(),"mfr15-"+name);
        if(f.isFile()) return f;
        File temp=File.createTempFile("mfr15-",".tmp",b.getCacheDir());
        try {
            try(InputStream in=b.getAssets().open("formula/"+name); OutputStream out=new FileOutputStream(temp)) {
                byte[] buf=new byte[131072]; int n;
                while((n=in.read(buf))!=-1) out.write(buf,0,n);
            }
            if(!temp.renameTo(f)) throw new IOException("Cannot store model");
            return f;
        } finally { temp.delete(); }
    }
    static String read(Book b,String data) throws Exception {
        byte[] raw=Base64.decode(data,Base64.DEFAULT);
        Bitmap bitmap=BitmapFactory.decodeByteArray(raw,0,raw.length);
        if(bitmap==null) throw new IOException("Invalid image");
        int w=bitmap.getWidth(),h=bitmap.getHeight(); int[] rgb;
        try {
            rgb=new int[w*h]; bitmap.getPixels(rgb,0,w,0,0,w,h);
        } finally { bitmap.recycle(); }
        String[] vocab=new String[1868];
        try(Scanner sc=new Scanner(b.getAssets().open("formula/tokenizer.json"),"UTF-8").useDelimiter("\\A")) {
            JSONObject v=new JSONObject(sc.next()).getJSONObject("model").getJSONObject("vocab");
            for(Iterator<String> it=v.keys();it.hasNext();) {
                String key=it.next(); vocab[v.getInt(key)]=key;
            }
        }
        return FormulaMfr.read(model(b,"encoder_model.onnx"),model(b,"decoder_model.onnx"),vocab,rgb,w,h);
    }
}
