package cn.local.notebook;
// A page contains six vertical units, so halves and thirds can share it in source order.
final class ExerciseSlots {
 int used=6; boolean newPage; int start,end;
 void take(int mode){int size=mode==2?3:mode==3?2:6;newPage=used+size>6;if(newPage)used=0;start=used;used+=size;end=used;}
}
