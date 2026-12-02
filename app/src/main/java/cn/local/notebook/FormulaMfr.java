package cn.local.notebook;

import ai.onnxruntime.*;
import java.io.*;
import java.nio.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

/** Pix2Text MFR 1.5, greedy decoding without KV cache. */
final class FormulaMfr {
    static String read(File encoder,File decoder,String[] vocab,int[] rgb,int w,int h) throws Exception {
        OrtEnvironment env=OrtEnvironment.getEnvironment();
        try(OrtSession.SessionOptions opts=new OrtSession.SessionOptions()) {
            opts.setIntraOpNumThreads(2);
            opts.setMemoryPatternOptimization(false);
            opts.setOptimizationLevel(OrtSession.SessionOptions.OptLevel.BASIC_OPT);
            float[][][] context;
            int n=FormulaPixels.SIZE;
            try(OrtSession enc=env.createSession(encoder.getPath(),opts);
                OnnxTensor input=OnnxTensor.createTensor(env,FloatBuffer.wrap(FormulaPixels.input(rgb,w,h)),new long[]{1,3,n,n});
                OrtSession.Result output=enc.run(Collections.singletonMap("pixel_values",input))) {
                context=(float[][][])output.get(0).getValue();
            }
            try(OrtSession dec=env.createSession(decoder.getPath(),opts);
                OnnxTensor hidden=OnnxTensor.createTensor(env,context)) {
                long[] ids=new long[257]; ids[0]=1;
                Map<String,OnnxTensor> inputs=new HashMap<>();
                inputs.put("encoder_hidden_states",hidden);
                for(int len=1;len<ids.length;len++) {
                    try(OnnxTensor seq=OnnxTensor.createTensor(env,LongBuffer.wrap(ids,0,len),new long[]{1,len})) {
                        inputs.put("input_ids",seq);
                        try(OrtSession.Result output=dec.run(inputs)) {
                            OnnxTensor logits=(OnnxTensor)output.get(0);
                            int size=(int)logits.getInfo().getShape()[2];
                            FloatBuffer scores=logits.getFloatBuffer();
                            int off=scores.limit()-size, best=0;
                            for(int i=1;i<size;i++) if(scores.get(off+i)>scores.get(off+best)) best=i;
                            if(best==2) {
                                String text=decode(ids,len,vocab);
                                if(text.isEmpty()) throw new IOException("Empty formula");
                                return text;
                            }
                            ids[len]=best;
                        }
                    }
                }
                throw new IOException("Formula exceeds token limit");
            }
        }
    }

    static String decode(long[] ids,int length,String[] vocab) throws IOException {
        int[] bytes=new int[512]; Arrays.fill(bytes,-1);
        int extra=256;
        for(int b=0;b<256;b++) {
            boolean direct=b>=33&&b<=126||b>=161&&b<=172||b>=174;
            bytes[direct?b:extra++]=b;
        }
        ByteArrayOutputStream out=new ByteArrayOutputStream();
        for(int i=1;i<length;i++) {
            int token=(int)ids[i];
            if(token<=4) continue; // tokenizer.json special tokens
            if(token>=vocab.length||vocab[token]==null) throw new IOException("Invalid token");
            for(char c:vocab[token].toCharArray()) {
                if(c>=bytes.length||bytes[c]<0) throw new IOException("Invalid byte-level token");
                out.write(bytes[c]);
            }
        }
        return new String(out.toByteArray(),StandardCharsets.UTF_8).trim();
    }
}
