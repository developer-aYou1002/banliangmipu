package cn.halfrice.mipu;

import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;
import java.util.UUID;

// Only PNGs in the temporary share directory may be read by the chosen recipient.
public final class PictureProvider extends ContentProvider {
    static Uri stage(Context context, byte[] bytes) throws IOException {
        File dir=new File(context.getCacheDir(),"wall");
        if(!dir.isDirectory()&&!dir.mkdirs())throw new IOException();
        File[] prior=dir.listFiles();
        if(prior!=null)for(File f:prior)if(f.lastModified()<System.currentTimeMillis()-86400000L)f.delete();
        File file=new File(dir,UUID.randomUUID().toString()+".png");
        try(FileOutputStream out=new FileOutputStream(file)){out.write(bytes);}
        return Uri.parse("content://cn.halfrice.mipu.pictures/"+file.getName());
    }
    private File resolve(Uri uri){
        String name=uri.getLastPathSegment();
        if(name==null||!name.matches("[a-f0-9-]{36}[.]png"))throw new IllegalArgumentException();
        return new File(new File(getContext().getCacheDir(),"wall"),name);
    }
    @Override public boolean onCreate(){return true;}
    @Override public String getType(Uri uri){return "image/png";}
    @Override public ParcelFileDescriptor openFile(Uri uri,String mode)throws FileNotFoundException{
        if(!"r".equals(mode))throw new FileNotFoundException();
        return ParcelFileDescriptor.open(resolve(uri),ParcelFileDescriptor.MODE_READ_ONLY);
    }
    @Override public Cursor query(Uri uri,String[] columns,String selection,String[] args,String order){
        File file=resolve(uri);
        MatrixCursor c=new MatrixCursor(columns==null?new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE}:columns);
        MatrixCursor.RowBuilder row=c.newRow();
        for(String key:c.getColumnNames()){
            if(OpenableColumns.DISPLAY_NAME.equals(key))row.add(file.getName());
            else if(OpenableColumns.SIZE.equals(key))row.add(file.length());
            else row.add(null);
        }
        return c;
    }
    @Override public Uri insert(Uri u,ContentValues v){throw new UnsupportedOperationException();}
    @Override public int update(Uri u,ContentValues v,String s,String[] a){throw new UnsupportedOperationException();}
    @Override public int delete(Uri u,String s,String[] a){throw new UnsupportedOperationException();}
}
