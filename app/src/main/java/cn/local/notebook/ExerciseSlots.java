package cn.local.notebook;
// Coordinates in A4 PDF points. Rows use their measured height, not a fixed slot.
final class ExerciseSlots {
 static final int LEFT=34,FULL=526,GUTTER=18,HALF=(FULL-GUTTER)/2,TOP=76,BOTTOM=800,MAX_HEIGHT=BOTTOM-TOP;
 int cursor=TOP,page=0,top; boolean newPage;
 static int width(boolean pair){return pair?HALF:FULL;}
 static int x(int column){return LEFT+column*(HALF+GUTTER);}
 static boolean rightPartner(int mode,int nextMode){return mode==2&&nextMode==2;}
 void take(int height){if(height<1||height>MAX_HEIGHT)throw new IllegalArgumentException();newPage=page==0||cursor+height>BOTTOM;if(newPage){page++;cursor=TOP;}top=cursor;cursor=top+height+12;}
}
