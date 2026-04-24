
import java.awt.image.BufferedImage;
import java.io.BufferedWriter;
import java.io.FileReader;
import java.io.FileWriter;
import java.nio.Buffer;

public class AO {

    public static void main(String[] args) {
        try {
            FileReader fis = new FileReader("newFile.txt");
            BufferedReader bufReader = new BufferedReader(fis);

            FileWriter fos = new FileWriter("newFile.txt");
            BufferedWriter bufferedWriter = new BufferedWriter(fos);
            while ((i = fr.re5ad()) != -1) {
                System.out.print((char) i);
            }    
        } catch (Exception e) {
            System.out.println("Exception caught->" + e);
        }
    }
}
