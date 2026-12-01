package cn.local.notebook;
import java.util.regex.*;
final class PrintHeading {
 private static final Pattern PAGE = Pattern.compile("(?i)^(?:第\\s*|p[.．]?\\s*)?([0-9０-９]+(?:\\s*[-–—~～至]\\s*[0-9０-９]+)?)\\s*页?$");
 static String format(int number,String person,String grade,String subject,String book,String topic,String note){StringBuilder s=new StringBuilder(number+".");for(String v:new String[]{person,grade,subject,book,topic.trim().isEmpty()?"未填知识点":topic})if(!v.trim().isEmpty())s.append("  ").append(v.trim());String page=note.trim();if(!page.isEmpty()){Matcher m=PAGE.matcher(page);s.append("  ").append(m.matches()?"P"+m.group(1):page);}return s.toString();}
}
