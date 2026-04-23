/**
 * Mock Database Service for Testing
 * 
 * Provides mock data with 15 songs per artist for all 10 artists (150 total songs)
 */

interface Artist {
  id: number;
  name: string;
  image_path: string;
}

interface Song {
  id: number;
  title: string;
  artist_id: number;
  gaana_url: string;
  duration: number;
  language: string;
}

class MockDatabaseService {
  private mockArtists: Artist[] = [
    { id: 1, name: 'Kishore Kumar', image_path: 'artists/kishore-kumar.jpg' },
    { id: 2, name: 'Arijit Singh', image_path: 'artists/arijit-singh.jpg' },
    { id: 3, name: 'Shreya Ghoshal', image_path: 'artists/shreya-ghoshal.jpg' },
    { id: 4, name: 'Sonu Nigam', image_path: 'artists/sonu-nigam.jpg' },
    { id: 5, name: 'Sanam Band', image_path: 'artists/sanam-band.jpg' },
    { id: 6, name: 'Atif Aslam', image_path: 'artists/atif-aslam.jpg' },
    { id: 7, name: 'KK', image_path: 'artists/kk.jpg' },
    { id: 8, name: 'Sunidhi Chauhan', image_path: 'artists/sunidhi-chauhan.jpg' },
    { id: 9, name: 'Mohammed Rafi', image_path: 'artists/mohammed-rafi.jpg' },
    { id: 10, name: 'Lata Mangeshkar', image_path: 'artists/lata-mangeshkar.jpg' }
  ];

  private mockSongs: Song[] = [
    // Kishore Kumar - 15 songs (IDs 1-15)
    { id: 1, title: 'Roop Tera Mastana', artist_id: 1, gaana_url: 'https://gaana.com/song/roop-tera-mastana', duration: 245, language: 'Hindi' },
    { id: 2, title: 'Mere Sapno Ki Rani', artist_id: 1, gaana_url: 'https://gaana.com/song/mere-sapno-ki-rani', duration: 198, language: 'Hindi' },
    { id: 3, title: 'Ek Chatur Naar', artist_id: 1, gaana_url: 'https://gaana.com/song/ek-chatur-naar', duration: 312, language: 'Hindi' },
    { id: 4, title: 'Zindagi Ek Safar', artist_id: 1, gaana_url: 'https://gaana.com/song/zindagi-ek-safar', duration: 267, language: 'Hindi' },
    { id: 5, title: 'Pal Pal Dil Ke Paas', artist_id: 1, gaana_url: 'https://gaana.com/song/pal-pal-dil-ke-paas', duration: 289, language: 'Hindi' },
    { id: 6, title: 'Khaike Paan Banaras Wala', artist_id: 1, gaana_url: 'https://gaana.com/song/khaike-paan', duration: 234, language: 'Hindi' },
    { id: 7, title: 'Yeh Shaam Mastani', artist_id: 1, gaana_url: 'https://gaana.com/song/yeh-shaam-mastani', duration: 256, language: 'Hindi' },
    { id: 8, title: 'Dil Kya Kare', artist_id: 1, gaana_url: 'https://gaana.com/song/dil-kya-kare', duration: 278, language: 'Hindi' },
    { id: 9, title: 'Haal Kaisa Hai Janab Ka', artist_id: 1, gaana_url: 'https://gaana.com/song/haal-kaisa-hai', duration: 245, language: 'Hindi' },
    { id: 10, title: 'Ek Ladki Bheegi Bhaagi Si', artist_id: 1, gaana_url: 'https://gaana.com/song/ek-ladki-bheegi', duration: 298, language: 'Hindi' },
    { id: 11, title: 'Aanewala Pal', artist_id: 1, gaana_url: 'https://gaana.com/song/aanewala-pal', duration: 312, language: 'Hindi' },
    { id: 12, title: 'Dil Aisa Kisi Ne Mera Toda', artist_id: 1, gaana_url: 'https://gaana.com/song/dil-aisa-kisi', duration: 267, language: 'Hindi' },
    { id: 13, title: 'Meri Bheegi Bheegi Si', artist_id: 1, gaana_url: 'https://gaana.com/song/meri-bheegi', duration: 234, language: 'Hindi' },
    { id: 14, title: 'Paisa Yeh Paisa', artist_id: 1, gaana_url: 'https://gaana.com/song/paisa-yeh-paisa', duration: 289, language: 'Hindi' },
    { id: 15, title: 'Pag Ghunghroo Bandh', artist_id: 1, gaana_url: 'https://gaana.com/song/pag-ghunghroo', duration: 256, language: 'Hindi' },

    // Arijit Singh - 15 songs (IDs 16-30)
    { id: 16, title: 'Tum Hi Ho', artist_id: 2, gaana_url: 'https://gaana.com/song/tum-hi-ho', duration: 262, language: 'Hindi' },
    { id: 17, title: 'Channa Mereya', artist_id: 2, gaana_url: 'https://gaana.com/song/channa-mereya', duration: 298, language: 'Hindi' },
    { id: 18, title: 'Raabta', artist_id: 2, gaana_url: 'https://gaana.com/song/raabta', duration: 234, language: 'Hindi' },
    { id: 19, title: 'Ae Dil Hai Mushkil', artist_id: 2, gaana_url: 'https://gaana.com/song/ae-dil-hai-mushkil', duration: 276, language: 'Hindi' },
    { id: 20, title: 'Gerua', artist_id: 2, gaana_url: 'https://gaana.com/song/gerua', duration: 289, language: 'Hindi' },
    { id: 21, title: 'Pal', artist_id: 2, gaana_url: 'https://gaana.com/song/pal', duration: 245, language: 'Hindi' },
    { id: 22, title: 'Kabira', artist_id: 2, gaana_url: 'https://gaana.com/song/kabira', duration: 267, language: 'Hindi' },
    { id: 23, title: 'Shayad', artist_id: 2, gaana_url: 'https://gaana.com/song/shayad', duration: 312, language: 'Hindi' },
    { id: 24, title: 'Kesariya', artist_id: 2, gaana_url: 'https://gaana.com/song/kesariya', duration: 298, language: 'Hindi' },
    { id: 25, title: 'Hawayein', artist_id: 2, gaana_url: 'https://gaana.com/song/hawayein', duration: 234, language: 'Hindi' },
    { id: 26, title: 'Kalank', artist_id: 2, gaana_url: 'https://gaana.com/song/kalank', duration: 256, language: 'Hindi' },
    { id: 27, title: 'Tera Yaar Hoon Main', artist_id: 2, gaana_url: 'https://gaana.com/song/tera-yaar', duration: 278, language: 'Hindi' },
    { id: 28, title: 'Phir Bhi Tumko Chaahunga', artist_id: 2, gaana_url: 'https://gaana.com/song/phir-bhi-tumko', duration: 289, language: 'Hindi' },
    { id: 29, title: 'Bolna', artist_id: 2, gaana_url: 'https://gaana.com/song/bolna', duration: 267, language: 'Hindi' },
    { id: 30, title: 'Soch Na Sake', artist_id: 2, gaana_url: 'https://gaana.com/song/soch-na-sake', duration: 245, language: 'Hindi' },

    // Shreya Ghoshal - 15 songs (IDs 31-45)
    { id: 31, title: 'Teri Ore', artist_id: 3, gaana_url: 'https://gaana.com/song/teri-ore', duration: 298, language: 'Hindi' },
    { id: 32, title: 'Sunn Raha Hai', artist_id: 3, gaana_url: 'https://gaana.com/song/sunn-raha-hai', duration: 267, language: 'Hindi' },
    { id: 33, title: 'Manwa Laage', artist_id: 3, gaana_url: 'https://gaana.com/song/manwa-laage', duration: 234, language: 'Hindi' },
    { id: 34, title: 'Ghoomar', artist_id: 3, gaana_url: 'https://gaana.com/song/ghoomar', duration: 312, language: 'Hindi' },
    { id: 35, title: 'Deewani Mastani', artist_id: 3, gaana_url: 'https://gaana.com/song/deewani-mastani', duration: 289, language: 'Hindi' },
    { id: 36, title: 'Nagada Sang Dhol', artist_id: 3, gaana_url: 'https://gaana.com/song/nagada-sang-dhol', duration: 256, language: 'Hindi' },
    { id: 37, title: 'Silsila Ye Chaahat Ka', artist_id: 3, gaana_url: 'https://gaana.com/song/silsila-ye-chaahat', duration: 278, language: 'Hindi' },
    { id: 38, title: 'Bairi Piya', artist_id: 3, gaana_url: 'https://gaana.com/song/bairi-piya', duration: 245, language: 'Hindi' },
    { id: 39, title: 'Chikni Chameli', artist_id: 3, gaana_url: 'https://gaana.com/song/chikni-chameli', duration: 267, language: 'Hindi' },
    { id: 40, title: 'Dola Re Dola', artist_id: 3, gaana_url: 'https://gaana.com/song/dola-re-dola', duration: 298, language: 'Hindi' },
    { id: 41, title: 'Jaadu Hai Nasha Hai', artist_id: 3, gaana_url: 'https://gaana.com/song/jaadu-hai-nasha', duration: 234, language: 'Hindi' },
    { id: 42, title: 'Mere Dholna', artist_id: 3, gaana_url: 'https://gaana.com/song/mere-dholna', duration: 312, language: 'Hindi' },
    { id: 43, title: 'Piyu Bole', artist_id: 3, gaana_url: 'https://gaana.com/song/piyu-bole', duration: 289, language: 'Hindi' },
    { id: 44, title: 'Saans', artist_id: 3, gaana_url: 'https://gaana.com/song/saans', duration: 256, language: 'Hindi' },
    { id: 45, title: 'Yeh Ishq Haaye', artist_id: 3, gaana_url: 'https://gaana.com/song/yeh-ishq-haaye', duration: 278, language: 'Hindi' },

    // Sonu Nigam - 15 songs (IDs 46-60)
    { id: 46, title: 'Kal Ho Naa Ho', artist_id: 4, gaana_url: 'https://gaana.com/song/kal-ho-naa-ho', duration: 312, language: 'Hindi' },
    { id: 47, title: 'Abhi Mujh Mein Kahin', artist_id: 4, gaana_url: 'https://gaana.com/song/abhi-mujh-mein', duration: 289, language: 'Hindi' },
    { id: 48, title: 'Suraj Hua Maddham', artist_id: 4, gaana_url: 'https://gaana.com/song/suraj-hua-maddham', duration: 267, language: 'Hindi' },
    { id: 49, title: 'Sandese Aate Hai', artist_id: 4, gaana_url: 'https://gaana.com/song/sandese-aate-hai', duration: 298, language: 'Hindi' },
    { id: 50, title: 'Do Pal', artist_id: 4, gaana_url: 'https://gaana.com/song/do-pal', duration: 234, language: 'Hindi' },
    { id: 51, title: 'Main Agar Kahoon', artist_id: 4, gaana_url: 'https://gaana.com/song/main-agar-kahoon', duration: 256, language: 'Hindi' },
    { id: 52, title: 'Saathiya', artist_id: 4, gaana_url: 'https://gaana.com/song/saathiya', duration: 278, language: 'Hindi' },
    { id: 53, title: 'Tumse Milke Dilka', artist_id: 4, gaana_url: 'https://gaana.com/song/tumse-milke', duration: 245, language: 'Hindi' },
    { id: 54, title: 'Dil Dooba', artist_id: 4, gaana_url: 'https://gaana.com/song/dil-dooba', duration: 267, language: 'Hindi' },
    { id: 55, title: 'Yeh Dil Deewana', artist_id: 4, gaana_url: 'https://gaana.com/song/yeh-dil-deewana', duration: 289, language: 'Hindi' },
    { id: 56, title: 'Zoobi Doobi', artist_id: 4, gaana_url: 'https://gaana.com/song/zoobi-doobi', duration: 312, language: 'Hindi' },
    { id: 57, title: 'Ishq Bina', artist_id: 4, gaana_url: 'https://gaana.com/song/ishq-bina', duration: 298, language: 'Hindi' },
    { id: 58, title: 'Mujhe Raat Din', artist_id: 4, gaana_url: 'https://gaana.com/song/mujhe-raat-din', duration: 234, language: 'Hindi' },
    { id: 59, title: 'Panchi Nadiya Pawan', artist_id: 4, gaana_url: 'https://gaana.com/song/panchi-nadiya', duration: 256, language: 'Hindi' },
    { id: 60, title: 'Satrangi Re', artist_id: 4, gaana_url: 'https://gaana.com/song/satrangi-re', duration: 278, language: 'Hindi' },

    // Sanam Band - 15 songs (IDs 61-75)
    { id: 61, title: 'Lag Ja Gale', artist_id: 5, gaana_url: 'https://gaana.com/song/lag-ja-gale', duration: 245, language: 'Hindi' },
    { id: 62, title: 'Gulabi Aankhen', artist_id: 5, gaana_url: 'https://gaana.com/song/gulabi-aankhen', duration: 267, language: 'Hindi' },
    { id: 63, title: 'Kya Hua Tera Wada', artist_id: 5, gaana_url: 'https://gaana.com/song/kya-hua-tera-wada', duration: 289, language: 'Hindi' },
    { id: 64, title: 'Mere Mehboob Qayamat Hogi', artist_id: 5, gaana_url: 'https://gaana.com/song/mere-mehboob', duration: 312, language: 'Hindi' },
    { id: 65, title: 'Pehla Nasha', artist_id: 5, gaana_url: 'https://gaana.com/song/pehla-nasha', duration: 298, language: 'Hindi' },
    { id: 66, title: 'Yeh Raatein Yeh Mausam', artist_id: 5, gaana_url: 'https://gaana.com/song/yeh-raatein', duration: 234, language: 'Hindi' },
    { id: 67, title: 'Aaj Kal Tere Mere', artist_id: 5, gaana_url: 'https://gaana.com/song/aaj-kal-tere', duration: 256, language: 'Hindi' },
    { id: 68, title: 'Hawa Hawa', artist_id: 5, gaana_url: 'https://gaana.com/song/hawa-hawa', duration: 278, language: 'Hindi' },
    { id: 69, title: 'Ishq Bulaava', artist_id: 5, gaana_url: 'https://gaana.com/song/ishq-bulaava', duration: 245, language: 'Hindi' },
    { id: 70, title: 'Main Hoon Hero Tera', artist_id: 5, gaana_url: 'https://gaana.com/song/main-hoon-hero', duration: 267, language: 'Hindi' },
    { id: 71, title: 'Tera Chehra', artist_id: 5, gaana_url: 'https://gaana.com/song/tera-chehra', duration: 289, language: 'Hindi' },
    { id: 72, title: 'Tum Jo Aaye', artist_id: 5, gaana_url: 'https://gaana.com/song/tum-jo-aaye', duration: 312, language: 'Hindi' },
    { id: 73, title: 'Zara Sa', artist_id: 5, gaana_url: 'https://gaana.com/song/zara-sa', duration: 298, language: 'Hindi' },
    { id: 74, title: 'Bheegi Bheegi', artist_id: 5, gaana_url: 'https://gaana.com/song/bheegi-bheegi', duration: 234, language: 'Hindi' },
    { id: 75, title: 'Dil Diyan Gallan', artist_id: 5, gaana_url: 'https://gaana.com/song/dil-diyan-gallan', duration: 256, language: 'Hindi' },

    // Atif Aslam - 15 songs (IDs 76-90)
    { id: 76, title: 'Jeene Laga Hoon', artist_id: 6, gaana_url: 'https://gaana.com/song/jeene-laga-hoon', duration: 278, language: 'Hindi' },
    { id: 77, title: 'Pehli Dafa', artist_id: 6, gaana_url: 'https://gaana.com/song/pehli-dafa', duration: 245, language: 'Hindi' },
    { id: 78, title: 'Tera Hone Laga Hoon', artist_id: 6, gaana_url: 'https://gaana.com/song/tera-hone-laga', duration: 267, language: 'Hindi' },
    { id: 79, title: 'Tere Sang Yaara', artist_id: 6, gaana_url: 'https://gaana.com/song/tere-sang-yaara', duration: 289, language: 'Hindi' },
    { id: 80, title: 'Dil Diyan Gallan', artist_id: 6, gaana_url: 'https://gaana.com/song/dil-diyan-gallan-atif', duration: 312, language: 'Hindi' },
    { id: 81, title: 'Bakhuda Tumhi Ho', artist_id: 6, gaana_url: 'https://gaana.com/song/bakhuda-tumhi-ho', duration: 298, language: 'Hindi' },
    { id: 82, title: 'Doorie', artist_id: 6, gaana_url: 'https://gaana.com/song/doorie', duration: 234, language: 'Hindi' },
    { id: 83, title: 'Jal Pari', artist_id: 6, gaana_url: 'https://gaana.com/song/jal-pari', duration: 256, language: 'Hindi' },
    { id: 84, title: 'Kuch Is Tarah', artist_id: 6, gaana_url: 'https://gaana.com/song/kuch-is-tarah', duration: 278, language: 'Hindi' },
    { id: 85, title: 'Meri Kahani', artist_id: 6, gaana_url: 'https://gaana.com/song/meri-kahani', duration: 245, language: 'Hindi' },
    { id: 86, title: 'O Saathi', artist_id: 6, gaana_url: 'https://gaana.com/song/o-saathi', duration: 267, language: 'Hindi' },
    { id: 87, title: 'Paniyon Sa', artist_id: 6, gaana_url: 'https://gaana.com/song/paniyon-sa', duration: 289, language: 'Hindi' },
    { id: 88, title: 'Tajdar-E-Haram', artist_id: 6, gaana_url: 'https://gaana.com/song/tajdar-e-haram', duration: 312, language: 'Hindi' },
    { id: 89, title: 'Woh Lamhe', artist_id: 6, gaana_url: 'https://gaana.com/song/woh-lamhe', duration: 298, language: 'Hindi' },
    { id: 90, title: 'Yakeen', artist_id: 6, gaana_url: 'https://gaana.com/song/yakeen', duration: 234, language: 'Hindi' },

    // KK - 15 songs (IDs 91-105)
    { id: 91, title: 'Khuda Jaane', artist_id: 7, gaana_url: 'https://gaana.com/song/khuda-jaane', duration: 256, language: 'Hindi' },
    { id: 92, title: 'Tadap Tadap', artist_id: 7, gaana_url: 'https://gaana.com/song/tadap-tadap', duration: 278, language: 'Hindi' },
    { id: 93, title: 'Aankhon Mein Teri', artist_id: 7, gaana_url: 'https://gaana.com/song/aankhon-mein-teri', duration: 245, language: 'Hindi' },
    { id: 94, title: 'Alvida', artist_id: 7, gaana_url: 'https://gaana.com/song/alvida', duration: 267, language: 'Hindi' },
    { id: 95, title: 'Awarapan Banjarapan', artist_id: 7, gaana_url: 'https://gaana.com/song/awarapan-banjarapan', duration: 289, language: 'Hindi' },
    { id: 96, title: 'Beete Lamhein', artist_id: 7, gaana_url: 'https://gaana.com/song/beete-lamhein', duration: 312, language: 'Hindi' },
    { id: 97, title: 'Dil Ibadat', artist_id: 7, gaana_url: 'https://gaana.com/song/dil-ibadat', duration: 298, language: 'Hindi' },
    { id: 98, title: 'Dil Kyun Yeh Mera', artist_id: 7, gaana_url: 'https://gaana.com/song/dil-kyun-yeh-mera', duration: 234, language: 'Hindi' },
    { id: 99, title: 'Kya Mujhe Pyaar Hai', artist_id: 7, gaana_url: 'https://gaana.com/song/kya-mujhe-pyaar', duration: 256, language: 'Hindi' },
    { id: 100, title: 'Labon Ko', artist_id: 7, gaana_url: 'https://gaana.com/song/labon-ko', duration: 278, language: 'Hindi' },
    { id: 101, title: 'Mera Pehla Pehla Pyaar', artist_id: 7, gaana_url: 'https://gaana.com/song/mera-pehla-pyaar', duration: 245, language: 'Hindi' },
    { id: 102, title: 'Pyaar Ke Pal', artist_id: 7, gaana_url: 'https://gaana.com/song/pyaar-ke-pal', duration: 267, language: 'Hindi' },
    { id: 103, title: 'Sach Keh Raha Hai', artist_id: 7, gaana_url: 'https://gaana.com/song/sach-keh-raha', duration: 289, language: 'Hindi' },
    { id: 104, title: 'Tu Hi Meri Shab Hai', artist_id: 7, gaana_url: 'https://gaana.com/song/tu-hi-meri-shab', duration: 312, language: 'Hindi' },
    { id: 105, title: 'Zara Si Dil Mein', artist_id: 7, gaana_url: 'https://gaana.com/song/zara-si-dil-mein', duration: 298, language: 'Hindi' },

    // Sunidhi Chauhan - 15 songs (IDs 106-120)
    { id: 106, title: 'Sheila Ki Jawani', artist_id: 8, gaana_url: 'https://gaana.com/song/sheila-ki-jawani', duration: 234, language: 'Hindi' },
    { id: 107, title: 'Kamli', artist_id: 8, gaana_url: 'https://gaana.com/song/kamli', duration: 256, language: 'Hindi' },
    { id: 108, title: 'Dhoom Machale', artist_id: 8, gaana_url: 'https://gaana.com/song/dhoom-machale', duration: 278, language: 'Hindi' },
    { id: 109, title: 'Beedi', artist_id: 8, gaana_url: 'https://gaana.com/song/beedi', duration: 245, language: 'Hindi' },
    { id: 110, title: 'Crazy Kiya Re', artist_id: 8, gaana_url: 'https://gaana.com/song/crazy-kiya-re', duration: 267, language: 'Hindi' },
    { id: 111, title: 'Desi Girl', artist_id: 8, gaana_url: 'https://gaana.com/song/desi-girl', duration: 289, language: 'Hindi' },
    { id: 112, title: 'Aaja Nachle', artist_id: 8, gaana_url: 'https://gaana.com/song/aaja-nachle', duration: 312, language: 'Hindi' },
    { id: 113, title: 'Dance Pe Chance', artist_id: 8, gaana_url: 'https://gaana.com/song/dance-pe-chance', duration: 298, language: 'Hindi' },
    { id: 114, title: 'Mehboob Mere', artist_id: 8, gaana_url: 'https://gaana.com/song/mehboob-mere', duration: 234, language: 'Hindi' },
    { id: 115, title: 'Raat Ke Dhai Baje', artist_id: 8, gaana_url: 'https://gaana.com/song/raat-ke-dhai-baje', duration: 256, language: 'Hindi' },
    { id: 116, title: 'Shut Up & Bounce', artist_id: 8, gaana_url: 'https://gaana.com/song/shut-up-bounce', duration: 278, language: 'Hindi' },
    { id: 117, title: 'Ainvayi Ainvayi', artist_id: 8, gaana_url: 'https://gaana.com/song/ainvayi-ainvayi', duration: 245, language: 'Hindi' },
    { id: 118, title: 'Bin Tere', artist_id: 8, gaana_url: 'https://gaana.com/song/bin-tere', duration: 267, language: 'Hindi' },
    { id: 119, title: 'Deedar De', artist_id: 8, gaana_url: 'https://gaana.com/song/deedar-de', duration: 289, language: 'Hindi' },
    { id: 120, title: 'Halkat Jawani', artist_id: 8, gaana_url: 'https://gaana.com/song/halkat-jawani', duration: 312, language: 'Hindi' },

    // Mohammed Rafi - 15 songs (IDs 121-135)
    { id: 121, title: 'Chaudhvin Ka Chand', artist_id: 9, gaana_url: 'https://gaana.com/song/chaudhvin-ka-chand', duration: 298, language: 'Hindi' },
    { id: 122, title: 'Baharon Phool Barsao', artist_id: 9, gaana_url: 'https://gaana.com/song/baharon-phool-barsao', duration: 234, language: 'Hindi' },
    { id: 123, title: 'Aaj Mausam Bada Beimaan Hai', artist_id: 9, gaana_url: 'https://gaana.com/song/aaj-mausam-bada', duration: 256, language: 'Hindi' },
    { id: 124, title: 'Dil Ke Jharoke Mein', artist_id: 9, gaana_url: 'https://gaana.com/song/dil-ke-jharoke', duration: 278, language: 'Hindi' },
    { id: 125, title: 'Kya Hua Tera Wada', artist_id: 9, gaana_url: 'https://gaana.com/song/kya-hua-tera-wada-rafi', duration: 245, language: 'Hindi' },
    { id: 126, title: 'Likhe Jo Khat Tujhe', artist_id: 9, gaana_url: 'https://gaana.com/song/likhe-jo-khat', duration: 267, language: 'Hindi' },
    { id: 127, title: 'Main Zindagi Ka Saath', artist_id: 9, gaana_url: 'https://gaana.com/song/main-zindagi-ka-saath', duration: 289, language: 'Hindi' },
    { id: 128, title: 'Parda Hai Parda', artist_id: 9, gaana_url: 'https://gaana.com/song/parda-hai-parda', duration: 312, language: 'Hindi' },
    { id: 129, title: 'Tum Jo Mil Gaye Ho', artist_id: 9, gaana_url: 'https://gaana.com/song/tum-jo-mil-gaye', duration: 298, language: 'Hindi' },
    { id: 130, title: 'Yeh Duniya Yeh Mehfil', artist_id: 9, gaana_url: 'https://gaana.com/song/yeh-duniya-yeh-mehfil', duration: 234, language: 'Hindi' },
    { id: 131, title: 'Yeh Reshmi Zulfein', artist_id: 9, gaana_url: 'https://gaana.com/song/yeh-reshmi-zulfein', duration: 256, language: 'Hindi' },
    { id: 132, title: 'Aane Se Uske Aaye Bahar', artist_id: 9, gaana_url: 'https://gaana.com/song/aane-se-uske', duration: 278, language: 'Hindi' },
    { id: 133, title: 'Baar Baar Dekho', artist_id: 9, gaana_url: 'https://gaana.com/song/baar-baar-dekho', duration: 245, language: 'Hindi' },
    { id: 134, title: 'Chura Liya Hai Tumne', artist_id: 9, gaana_url: 'https://gaana.com/song/chura-liya-hai', duration: 267, language: 'Hindi' },
    { id: 135, title: 'Teri Bindiya Re', artist_id: 9, gaana_url: 'https://gaana.com/song/teri-bindiya-re', duration: 289, language: 'Hindi' },

    // Lata Mangeshkar - 15 songs (IDs 136-150)
    { id: 136, title: 'Lag Jaa Gale', artist_id: 10, gaana_url: 'https://gaana.com/song/lag-jaa-gale-lata', duration: 312, language: 'Hindi' },
    { id: 137, title: 'Ajeeb Dastan Hai Yeh', artist_id: 10, gaana_url: 'https://gaana.com/song/ajeeb-dastan', duration: 298, language: 'Hindi' },
    { id: 138, title: 'Pyar Kiya To Darna Kya', artist_id: 10, gaana_url: 'https://gaana.com/song/pyar-kiya-to-darna', duration: 234, language: 'Hindi' },
    { id: 139, title: 'Tere Bina Zindagi Se', artist_id: 10, gaana_url: 'https://gaana.com/song/tere-bina-zindagi', duration: 256, language: 'Hindi' },
    { id: 140, title: 'Aap Ki Nazron Ne Samjha', artist_id: 10, gaana_url: 'https://gaana.com/song/aap-ki-nazron', duration: 278, language: 'Hindi' },
    { id: 141, title: 'Chalte Chalte', artist_id: 10, gaana_url: 'https://gaana.com/song/chalte-chalte-lata', duration: 245, language: 'Hindi' },
    { id: 142, title: 'Ek Pyar Ka Nagma Hai', artist_id: 10, gaana_url: 'https://gaana.com/song/ek-pyar-ka-nagma', duration: 267, language: 'Hindi' },
    { id: 143, title: 'Humko Humise Chura Lo', artist_id: 10, gaana_url: 'https://gaana.com/song/humko-humise', duration: 289, language: 'Hindi' },
    { id: 144, title: 'Inhi Logon Ne', artist_id: 10, gaana_url: 'https://gaana.com/song/inhi-logon-ne', duration: 312, language: 'Hindi' },
    { id: 145, title: 'Kabhi Kabhie Mere Dil Mein', artist_id: 10, gaana_url: 'https://gaana.com/song/kabhi-kabhie-mere-dil', duration: 298, language: 'Hindi' },
    { id: 146, title: 'Mera Saaya Saath Hoga', artist_id: 10, gaana_url: 'https://gaana.com/song/mera-saaya-saath', duration: 234, language: 'Hindi' },
    { id: 147, title: 'Piya Tose Naina Lage Re', artist_id: 10, gaana_url: 'https://gaana.com/song/piya-tose-naina', duration: 256, language: 'Hindi' },
    { id: 148, title: 'Rangeela Re', artist_id: 10, gaana_url: 'https://gaana.com/song/rangeela-re', duration: 278, language: 'Hindi' },
    { id: 149, title: 'Tujhe Dekha To', artist_id: 10, gaana_url: 'https://gaana.com/song/tujhe-dekha-to', duration: 245, language: 'Hindi' },
    { id: 150, title: 'Yeh Galiyan Yeh Chaubara', artist_id: 10, gaana_url: 'https://gaana.com/song/yeh-galiyan-yeh-chaubara', duration: 267, language: 'Hindi' }
  ];

  /**
   * Test database connection (always returns true for mock)
   */
  async testConnection(): Promise<boolean> {
    console.log('Mock database connection test successful');
    return true;
  }

  /**
   * Get all artists from mock data
   */
  async getAllArtists(): Promise<Artist[]> {
    console.log(`Mock: Retrieved ${this.mockArtists.length} artists from database`);
    return [...this.mockArtists];
  }

  /**
   * Get songs by artist ID from mock data
   */
  async getSongsByArtistId(artistId: number): Promise<Song[]> {
    const songs = this.mockSongs.filter(song => song.artist_id === artistId);
    console.log(`Mock: Retrieved ${songs.length} songs for artist ID ${artistId}`);
    return songs;
  }

  /**
   * Get song by ID from mock data
   */
  async getSongById(songId: number): Promise<Song | null> {
    const song = this.mockSongs.find(song => song.id === songId);
    if (song) {
      console.log(`Mock: Retrieved song: ${song.title}`);
      return song;
    } else {
      console.log(`Mock: Song with ID ${songId} not found`);
      return null;
    }
  }
}

// Export singleton instance
export const mockDatabaseService = new MockDatabaseService();
