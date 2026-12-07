import { Button, Gap } from '@/component/atoms';
import { logo, maskot } from '@/image/illustrator';
import { Colors } from '@/utils/colors';
import { Fonts } from '@/utils/fonts';
import { router } from 'expo-router';
import { Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Onboarding() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.TextBox1}>
        <Image source={logo} style={styles.ImageLogo} />
        <Text style={styles.Text1}>Kerja Lebih Mudah,</Text>
        <Text style={styles.Text1}>Tumbuh Bersama</Text>
      </View>

      <Image source={maskot} style={styles.ImageMaskot} />

      <View style={styles.content}>
        <Text style={styles.Text2}>Hello Gardira,</Text>
        <Text style={styles.Text2}>Selamat Datang !</Text>

        <Gap height={23} />
        <Button title='Sudah Punya Akun ? Masuk disini' color={'#1B998B'} onPress={() => router.push('/login')}  />
          <Gap height={10}/>
        <Button title='Belum punya akun ? Daftar disini' color={'#C42847'} onPress={() => router.push('/register')}/>
        <View style={styles.version}>
          <Text style={styles.TextVersion}> SentraApp</Text>
          <Text style={styles.TextVersion}>v.1.0.0 2026</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.brand.primary,
  },
  ImageLogo: {
    height: 24,
    width: 104,
    marginBottom: 34
  },
  ImageMaskot: {
    // height: 425,
    width: '75%',        // Jangan 100%, agar gambar tidak ketarik ke tengah di layar lebar
    maxWidth: 320,       // Batasi ukuran maksimalnya saat dibuka di Web
    flex: 1,             // Tetap gunakan flex: 1 agar tingginya otomatis mengikuti sisa ruang
    alignSelf: 'flex-start', // Paksa posisi wadah gambar menempel ke pojok kiri
    marginLeft: -20,     // Geser sedikit ke kiri agar terpotong rapi di tepi layar (seperti di HP)
    marginTop: -240,      // Pengganti top: -80 agar tata letak lebih stabil
    resizeMode: 'contain',


  },
  TextBox1: {
    marginTop: 50,
    alignItems: 'flex-end',
    paddingHorizontal: 37
  },
  Text1: {
    fontSize: 22,
    fontFamily: Fonts.extraBold
  },
  Text2: {
    fontSize: 18,
    fontFamily: Fonts.bold
  },
  content: {
    flex: 1,
    justifyContent: 'flex-end',
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: Colors.surface.background,
    borderTopStartRadius: 27,
    borderTopEndRadius: 27,
    paddingHorizontal: 37,
    paddingVertical: 29
  },
  version: {
    alignItems: 'center',
    marginTop: 45
  },
  TextVersion: {
    fontSize: 10,
    fontFamily: Fonts.light
  }
});