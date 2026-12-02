package cn.local.notebook;

/** RGB Pillow-style separable bicubic resize (no padding or aspect-ratio preservation). */
final class FormulaPixels {
    static final int SIZE=384, BITS=22;
    static double kernel(double x) {
        x=Math.abs(x);
        if(x<1) return ((1.5*x-2.5)*x)*x+1;
        if(x<2) return (((-0.5*x+2.5)*x-4)*x)+2;
        return 0;
    }
    static int[][] weights(int n) {
        int[][] lines=new int[SIZE][];
        double ratio=(double)n/SIZE, scale=Math.max(1,ratio), support=2*scale;
        for(int i=0;i<SIZE;i++) {
            double center=(i+.5)*ratio;
            int lo=Math.max(0,(int)(center-support+.5)), hi=Math.min(n,(int)(center+support+.5));
            double[] w=new double[hi-lo]; double sum=0;
            for(int k=0;k<w.length;k++) sum+=(w[k]=kernel((k+lo-center+.5)/scale));
            int[] row=lines[i]=new int[w.length+1]; row[0]=lo;
            for(int k=0;k<w.length;k++) {
                double v=w[k]/sum*(1<<BITS);
                row[k+1]=(int)(v+(v<0?-.5:.5));
            }
        }
        return lines;
    }
    static int sample(int[] src,int[] row,int start,int stride) {
        int r=1<<(BITS-1),g=r,b=r;
        for(int k=1;k<row.length;k++) {
            int p=src[start+(row[0]+k-1)*stride], w=row[k];
            r+=(p>>>16&255)*w; g+=(p>>>8&255)*w; b+=(p&255)*w;
        }
        return clip(r)<<16|clip(g)<<8|clip(b);
    }
    static int clip(int v) { return Math.min(255,Math.max(0,v>>BITS)); }
    static float[] input(int[] rgb,int width,int height) {
        int[][] wx=weights(width),wy=weights(height);
        int[] temp=new int[SIZE*height];
        for(int y=0;y<height;y++) for(int x=0;x<SIZE;x++)
            temp[y*SIZE+x]=sample(rgb,wx[x],y*width,1);
        int area=SIZE*SIZE;
        float[] ret=new float[3*area];
        for(int y=0;y<SIZE;y++) for(int x=0;x<SIZE;x++) {
            int p=sample(temp,wy[y],x,SIZE),i=y*SIZE+x;
            for(int c=0;c<3;c++) ret[c*area+i]=(((p>>>(16-8*c)&255)/255f)-.5f)/.5f;
        }
        return ret;
    }
}
