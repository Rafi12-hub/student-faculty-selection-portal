/**
 * RGMCET CSE(AI&ML) Department - Fresh Seed Data
 * 11 Faculty Members, 4 Core Subjects, Mappings for Group A & Group B, and 263 Students
 */

const { db, withTransaction } = require('../src/config/database');
const bcrypt = require('bcryptjs');

const GROUP_A_STUDENTS = [
  { sNo: 1, regNo: '24091A3301', name: 'MOGHAL AAHIL BAIG' },
  { sNo: 2, regNo: '24091A3302', name: 'MADHAVARAM ABHITHA AKSHAYANI' },
  { sNo: 3, regNo: '24091A3303', name: 'MUCHUMARI ADITYA' },
  { sNo: 4, regNo: '24091A3304', name: 'SHAIK AEJAZ AHAMMAD' },
  { sNo: 5, regNo: '24091A3305', name: 'SHAIK AFIFA' },
  { sNo: 6, regNo: '24091A3307', name: 'GOPAVARAM AKHILA' },
  { sNo: 7, regNo: '24091A3308', name: 'THOTA AKSHAYA' },
  { sNo: 8, regNo: '24091A3310', name: 'SIRIGI REDDY AMRUTHA' },
  { sNo: 9, regNo: '24091A3311', name: 'PAGIDYALA ANANDA JYOTHI' },
  { sNo: 10, regNo: '24091A3312', name: 'KOTHAMASI ANANDA MANI' },
  { sNo: 11, regNo: '24091A3313', name: 'KURUBA ANIL' },
  { sNo: 12, regNo: '24091A3314', name: 'DARA ARUNA' },
  { sNo: 13, regNo: '24091A3315', name: 'SHAIK ASHRAFUDDINSHA' },
  { sNo: 14, regNo: '24091A3317', name: 'SHAIK AYESHA' },
  { sNo: 15, regNo: '24091A3318', name: 'RUPANAGUDI BABA BEE' },
  { sNo: 16, regNo: '24091A3319', name: 'ALVAKONDA BABU' },
  { sNo: 17, regNo: '24091A3320', name: 'TALARI BALAVARDHAN' },
  { sNo: 18, regNo: '24091A3321', name: 'PALLE BHANU PRIYA' },
  { sNo: 19, regNo: '24091A3322', name: 'MANTHAKANTI BHAVANA PRIYA' },
  { sNo: 20, regNo: '24091A3323', name: 'CHAMA VENKATA BHAVITHA REDDY' },
  { sNo: 21, regNo: '24091A3324', name: 'ENJAMURI BHAVYA' },
  { sNo: 22, regNo: '24091A3325', name: 'KAMITKAR BHAVYA' },
  { sNo: 23, regNo: '24091A3326', name: 'BANDI CHANDRA SUMANTH REDDY' },
  { sNo: 24, regNo: '24091A3327', name: 'CHINTHA CHANDRIKA' },
  { sNo: 25, regNo: '24091A3328', name: 'UTUKURU CHANDU' },
  { sNo: 26, regNo: '24091A3329', name: 'MIDDE CHARAN TEJA' },
  { sNo: 27, regNo: '24091A3330', name: 'KUNCHAMA CHINNA' },
  { sNo: 28, regNo: '24091A3331', name: 'MARKA DARSHINI' },
  { sNo: 29, regNo: '24091A3332', name: 'UMMINENI DEEPIKA' },
  { sNo: 30, regNo: '24091A3334', name: 'KAKANURU DEVAKI' },
  { sNo: 31, regNo: '24091A3335', name: 'RAMAYANAPU DEVENDRA PRASAD' },
  { sNo: 32, regNo: '24091A3336', name: 'KODURU DHARANI' },
  { sNo: 33, regNo: '24091A3337', name: 'AKULA DILEEP KUMAR' },
  { sNo: 34, regNo: '24091A3338', name: 'MULLA FEDHA HUSSEN' },
  { sNo: 35, regNo: '24091A3339', name: 'MALLU GANESH KUMAR REDDY' },
  { sNo: 36, regNo: '24091A3340', name: 'GOPISETTY GEETHA' },
  { sNo: 37, regNo: '24091A3341', name: 'SOMULA GIREESH KUMAR REDDY' },
  { sNo: 38, regNo: '24091A3342', name: 'EDIGA GIRI' },
  { sNo: 39, regNo: '24091A3343', name: 'SONTAM GOWTHAMI' },
  { sNo: 40, regNo: '24091A3345', name: 'DUGGINENI GURAPPADU' },
  { sNo: 41, regNo: '24091A3346', name: 'GALI GURU CHARAN' },
  { sNo: 42, regNo: '24091A3347', name: 'THUPAKULA GURU MADAN' },
  { sNo: 43, regNo: '24091A3348', name: 'CHELLUBOINA HARI SUDARSHAN' },
  { sNo: 44, regNo: '24091A3349', name: 'NAGURU HARINATH REDDY' },
  { sNo: 45, regNo: '24091A3350', name: 'POSA HARINI' },
  { sNo: 46, regNo: '24091A3351', name: 'L HARSHAVARDHAN' },
  { sNo: 47, regNo: '24091A3352', name: 'SANKULA HARSHAVARDHAN' },
  { sNo: 48, regNo: '24091A3353', name: 'YARRAGUNTLA HARSHITHA KUMARI' },
  { sNo: 49, regNo: '24091A3354', name: 'KONDLA PALLI HEMALATHA' },
  { sNo: 50, regNo: '24091A3355', name: 'YARRAM HEMANTH KUMAR REDDY' },
  { sNo: 51, regNo: '24091A3356', name: 'SIDDAVATAM HIMA SREE' },
  { sNo: 52, regNo: '24091A3357', name: 'PANYAM DUDEKULA HUSSAIN MOULI' },
  { sNo: 53, regNo: '24091A3358', name: 'SHAIK ILIYAS' },
  { sNo: 54, regNo: '24091A3360', name: 'BOORAGALA JAHIRA BEE' },
  { sNo: 55, regNo: '24091A3361', name: 'ANGADI JAHNAVI' },
  { sNo: 56, regNo: '24091A3362', name: 'PAMULURU JAHNAVI REDDY' },
  { sNo: 57, regNo: '24091A3363', name: 'YERUVA JAYASANKAR REDDY' },
  { sNo: 58, regNo: '24091A3364', name: 'GOPI JAYASIMHA' },
  { sNo: 59, regNo: '24091A3365', name: 'BOGABATHINA JAYA SREE' },
  { sNo: 60, regNo: '24091A3366', name: 'T JOHN PAUL' },
  { sNo: 61, regNo: '24091A3367', name: 'SHAIK KARISHMA' },
  { sNo: 62, regNo: '24091A3368', name: 'RAGE KARTHIK GOWD' },
  { sNo: 63, regNo: '24091A3369', name: 'ROKKAM KARTHIK REDDY' },
  { sNo: 64, regNo: '24091A3370', name: 'MAMILLA KAVYA SREE' },
  { sNo: 65, regNo: '24091A3371', name: 'CHEPURI KEERTHANA' },
  { sNo: 66, regNo: '24091A3372', name: 'MARAPPAGARI KEERTHANA' },
  { sNo: 67, regNo: '24091A3373', name: 'KUNDAVARAM KEERTHI' },
  { sNo: 68, regNo: '24091A3374', name: 'SHAIK KHALIL BASHA' },
  { sNo: 69, regNo: '24091A3375', name: 'ERAPOGU KHOWSHIK MATTHEW' },
  { sNo: 70, regNo: '24091A3376', name: 'YERASI KRISHNA PRIYA' },
  { sNo: 71, regNo: '24091A3377', name: 'K C KRISHNA SAI' },
  { sNo: 72, regNo: '24091A3378', name: 'VALLURU KRISHNA VENI' },
  { sNo: 73, regNo: '24091A3379', name: 'ATHIKARI LAKSHMI DEEPAK' },
  { sNo: 74, regNo: '24091A3380', name: 'MALLISETTY LAKSHMI' },
  { sNo: 75, regNo: '24091A3381', name: 'JAMMULA LAKSHMI PRASANNA' },
  { sNo: 76, regNo: '24091A3382', name: 'NALLABOTHULA LAVANYA' },
  { sNo: 77, regNo: '24091A3383', name: 'MALLENI LIKITH' },
  { sNo: 78, regNo: '24091A3384', name: 'ALLU LIKITHA' },
  { sNo: 79, regNo: '24091A3385', name: 'PABBATHI LOHITHA' },
  { sNo: 80, regNo: '24091A3386', name: 'BANDI LOKESH' },
  { sNo: 81, regNo: '24091A3387', name: 'KAMMARI LOKESH' },
  { sNo: 82, regNo: '24091A3388', name: 'CHENCHUGARI MADHURIMA' },
  { sNo: 83, regNo: '24091A3389', name: 'MARENNAGARI MADHUSUDHAN' },
  { sNo: 84, regNo: '24091A3390', name: 'POTHIREDDY MAHA LAKSHMI' },
  { sNo: 85, regNo: '24091A3391', name: 'ESARI MAHESH BABU' },
  { sNo: 86, regNo: '24091A3393', name: 'BOGGARAPU MAHITHA' },
  { sNo: 87, regNo: '24091A3394', name: 'THAPPETA MALLESH KUMAR' },
  { sNo: 88, regNo: '24091A3395', name: 'CHIMALA MALLI KARJUNA' },
  { sNo: 89, regNo: '24091A3396', name: 'BAINIGERI MANASA' },
  { sNo: 90, regNo: '24091A3397', name: 'VATTIVALLA MANASA' },
  { sNo: 91, regNo: '24091A3398', name: 'CHITTEPU MANISHA' },
  { sNo: 92, regNo: '24091A3399', name: 'ASKANURU MANJUNATH' },
  { sNo: 93, regNo: '24091A33A0', name: 'PUTTA MANJUNATH NAIDU' },
  { sNo: 94, regNo: '24091A33A1', name: 'GADDAM MANOJ KUMAR' },
  { sNo: 95, regNo: '24091A33A2', name: 'CHAKALI MEGHANA' },
  { sNo: 96, regNo: '24091A33A3', name: 'THAMMANENI MITHIN KUMAR REDDY' },
  { sNo: 97, regNo: '24091A33A5', name: 'SHAIK MOHAMMAD KAIF' },
  { sNo: 98, regNo: '24091A33A6', name: 'DAFADAR MOHAMMAD MUZAMMIL' },
  { sNo: 99, regNo: '24091A33A8', name: 'DEREDDY MOUNIKA' },
  { sNo: 100, regNo: '24091A33A9', name: 'DUDEKULA MOUNIKA' },
  { sNo: 101, regNo: '24091A33B0', name: 'GANGA MOUNIKA JOICE' },
  { sNo: 102, regNo: '24091A33B1', name: 'PALAGIRI MOUNIKA' },
  { sNo: 103, regNo: '24091A33B2', name: 'KAMPILI MUKESH' },
  { sNo: 104, regNo: '24091A33B3', name: 'MOMIN MUSFIRA JAHAN' },
  { sNo: 105, regNo: '24091A33B4', name: 'MD MUSKAAN KHANAM' },
  { sNo: 106, regNo: '24091A33B6', name: 'BETHAMSETTY NAGA DEEKSHITHA' },
  { sNo: 107, regNo: '24091A33B7', name: 'ALUVALA NAGA PUJITHA' },
  { sNo: 108, regNo: '24091A33B8', name: 'KOPPULA NAGA SANDEEP' },
  { sNo: 109, regNo: '24091A33B9', name: 'SOMULA NAGASREE CHAITRA' },
  { sNo: 110, regNo: '24091A33C2', name: 'PENETI NANDINI' },
  { sNo: 111, regNo: '24091A33C3', name: 'GUNTHA NAVEEN TEJA' },
  { sNo: 112, regNo: '24091A33C4', name: 'JANA NEERAJ' },
  { sNo: 113, regNo: '24091A33C5', name: 'NUKALA NIHITH' },
  { sNo: 114, regNo: '25095A3301', name: 'SYED ABID BASHA' },
  { sNo: 115, regNo: '25095A3302', name: 'ANCHA AMULYA VISHNU SAI' },
  { sNo: 116, regNo: '25095A3303', name: 'SHAIK ASIYAH' },
  { sNo: 117, regNo: '25095A3304', name: 'DUDEKULA AYESHA BEGUM' },
  { sNo: 118, regNo: '25095A3305', name: 'KATTUBADI FARHEEN' },
  { sNo: 119, regNo: '25095A3306', name: 'PENDEM GANESWARI' },
  { sNo: 120, regNo: '25095A3307', name: 'KOVURRI GURU TEJA' },
  { sNo: 121, regNo: '25095A3308', name: 'VALLEPU HARIPRIYA' },
  { sNo: 122, regNo: '25095A3309', name: 'MADAKA HARSHA VARDHAN' },
  { sNo: 123, regNo: '25095A3310', name: 'THUNGA LIKHITHA' },
  { sNo: 124, regNo: '25095A3311', name: 'JALAL MAHAMMAD SOHAIL' },
  { sNo: 125, regNo: '25095A3312', name: 'BUDURU MAHESH' },
  { sNo: 126, regNo: '25095A3313', name: 'CHINTAKUNTLA MALLIKARJUNA REDDY' },
  { sNo: 127, regNo: '25095A3314', name: 'PALAKU MANOJ' },
  { sNo: 128, regNo: '25095A3315', name: 'SHAIK MASULDAR ALTHAF' },
  { sNo: 129, regNo: '25095A3316', name: 'BOMMANA MUKUNDA REDDY' },
  { sNo: 130, regNo: '25095A3317', name: 'GANGARAPU PRANESH REDDY' },
  { sNo: 131, regNo: '24091A33C6', name: 'CHINTHALAPALLI NIRANJAN REDDY' },
  { sNo: 132, regNo: '24091A33C7', name: 'SINGA PADMAVATHI' }
];

const GROUP_B_STUDENTS = [
  { sNo: 1, regNo: '24091A33C8', name: 'NAGURU PALLAVI' },
  { sNo: 2, regNo: '24091A33C9', name: 'BACHHILI PARTHASARADHI REDDY' },
  { sNo: 3, regNo: '24091A33D0', name: 'BANDAPALLI PAVANI' },
  { sNo: 4, regNo: '24091A33D1', name: 'SUDHAPRATHI PAVANKUMAR' },
  { sNo: 5, regNo: '24091A33D2', name: 'DOMBARI PEDDA VENKATESWARLU' },
  { sNo: 6, regNo: '24091A33D3', name: 'KONKA PRADEEP KUMAR' },
  { sNo: 7, regNo: '24091A33D4', name: 'SINGAMPALLI PRANATHEE' },
  { sNo: 8, regNo: '24091A33D5', name: 'GOSA PRASHANTH KUMAR' },
  { sNo: 9, regNo: '24091A33D6', name: 'AVULASETTI PRASHANTHI' },
  { sNo: 10, regNo: '24091A33D7', name: 'RAMAVATH PRATHAP NAIK' },
  { sNo: 11, regNo: '24091A33D8', name: 'RACHARLA PRATHAP' },
  { sNo: 12, regNo: '24091A33D9', name: 'KURUVA PRAVEEN KUMAR' },
  { sNo: 13, regNo: '24091A33E0', name: 'TALARI PRIYANKA' },
  { sNo: 14, regNo: '24091A33E1', name: 'VADLAMUDI PRIYANKA' },
  { sNo: 15, regNo: '24091A33E2', name: 'VADDE RAGHU' },
  { sNo: 16, regNo: '24091A33E3', name: 'REPALLI RAJESH' },
  { sNo: 17, regNo: '24091A33E4', name: 'MAILA RAM CHARAN' },
  { sNo: 18, regNo: '24091A33E5', name: 'BANDI RAMA SUPRIYA' },
  { sNo: 19, regNo: '24091A33E6', name: 'ITIKELA RAVI CHANDRIKA' },
  { sNo: 20, regNo: '24091A33E7', name: 'UPPARA RAVI KUMAR' },
  { sNo: 21, regNo: '24091A33E8', name: 'AVULA REVANTH' },
  { sNo: 22, regNo: '24091A33E9', name: 'CHINTHAMANU REVATHI' },
  { sNo: 23, regNo: '24091A33F0', name: 'CHOWDAM RITHEESH' },
  { sNo: 24, regNo: '24091A33F1', name: 'BUDEDU ROSHAN SREERAM' },
  { sNo: 25, regNo: '24091A33F2', name: 'GATE RUSHDA TABASSUM' },
  { sNo: 26, regNo: '24091A33F3', name: 'KETHAPALLI RUTHIKA' },
  { sNo: 27, regNo: '24091A33F4', name: 'SHAIK SABERIN' },
  { sNo: 28, regNo: '24091A33F5', name: 'DODLA SAHITHI' },
  { sNo: 29, regNo: '24091A33F6', name: 'KONDURU SAI BHARATH KUMAR RAJU' },
  { sNo: 30, regNo: '24091A33F7', name: 'BODAPATI SAI BINDU' },
  { sNo: 31, regNo: '24091A33F8', name: 'SOMA SAI CHARAN' },
  { sNo: 32, regNo: '24091A33F9', name: 'NERAVATI SAI GNANESH' },
  { sNo: 33, regNo: '24091A33G1', name: 'MUKKAMALLA SAI KARTHIK REDDY' },
  { sNo: 34, regNo: '24091A33G2', name: 'KENCHERLA SAI KUMAR' },
  { sNo: 35, regNo: '24091A33G3', name: 'TEPPA SAI PAVITHRA' },
  { sNo: 36, regNo: '24091A33G4', name: 'BANDA SAIKIRAN' },
  { sNo: 37, regNo: '24091A33G5', name: 'GAVIREDDY SAISUSMITHA' },
  { sNo: 38, regNo: '24091A33G6', name: 'SHAIK SAMI' },
  { sNo: 39, regNo: '24091A33G7', name: 'SHAIK SANA KOUSAR' },
  { sNo: 40, regNo: '24091A33G8', name: 'YEDDULA SANDEEP REDDY' },
  { sNo: 41, regNo: '24091A33G9', name: 'VADLA SANGEETHA' },
  { sNo: 42, regNo: '24091A33H0', name: 'YERUVA SANGEETHA' },
  { sNo: 43, regNo: '24091A33H1', name: 'SHAIK SANIYA' },
  { sNo: 44, regNo: '24091A33H2', name: 'SHAIK SANIYA' },
  { sNo: 45, regNo: '24091A33H3', name: 'PAGIDI SANJEEVA SAI SREEJA' },
  { sNo: 46, regNo: '24091A33H4', name: 'CHALLA SANTHOSH' },
  { sNo: 47, regNo: '24091A33H5', name: 'TAPPETA SANTHOSH' },
  { sNo: 48, regNo: '24091A33H6', name: 'TADIMARRI SATISH REDDY' },
  { sNo: 49, regNo: '24091A33H7', name: 'BAIRAPURAM SHANKAR' },
  { sNo: 50, regNo: '24091A33H8', name: 'BANALA SHANMUKHA SRI PRIYA' },
  { sNo: 51, regNo: '24091A33H9', name: 'ARAVETI SHARANYA' },
  { sNo: 52, regNo: '24091A33J0', name: 'SUNKU SHARMITH' },
  { sNo: 53, regNo: '24091A33J1', name: 'MEDAM SHILPA' },
  { sNo: 54, regNo: '24091A33J2', name: 'MARAM SHIVA KISHORE' },
  { sNo: 55, regNo: '24091A33J3', name: 'VEMPALLE SIVA MADHURIMA' },
  { sNo: 56, regNo: '24091A33J4', name: 'RASAPUTHRA SIVA NANDINI' },
  { sNo: 57, regNo: '24091A33J6', name: 'PEBBATI SNEHA' },
  { sNo: 58, regNo: '24091A33J7', name: 'SHAIK CHENNURU SOHAIL' },
  { sNo: 59, regNo: '24091A33J8', name: 'SINGIRIGARI SPURTHI' },
  { sNo: 60, regNo: '24091A33K0', name: 'BHAVANASI SRAVANTHI' },
  { sNo: 61, regNo: '24091A33K1', name: 'PASAM SRAVYA' },
  { sNo: 62, regNo: '24091A33K2', name: 'NAKKA SREELEKHA' },
  { sNo: 63, regNo: '24091A33K3', name: 'DASARI SREEVALLI' },
  { sNo: 64, regNo: '24091A33K4', name: 'VADDAMANU SRINIVAS' },
  { sNo: 65, regNo: '24091A33K5', name: 'YELAGGARI SRIVANI' },
  { sNo: 66, regNo: '24091A33K6', name: 'PINJARI STREET MABUSUBANI' },
  { sNo: 67, regNo: '24091A33K7', name: 'KAKARLA SUBHAN BASHA' },
  { sNo: 68, regNo: '24091A33K8', name: 'UPPARI SUBHARATHI' },
  { sNo: 69, regNo: '24091A33K9', name: 'MANTI SUCHARITHA' },
  { sNo: 70, regNo: '24091A33M1', name: 'PEBBETI SUJITHA' },
  { sNo: 71, regNo: '24091A33M2', name: 'SALKAPURAM SUMANTH TEJA' },
  { sNo: 72, regNo: '24091A33M3', name: 'SHAIK SUMAYA' },
  { sNo: 73, regNo: '24091A33M4', name: 'VIDUDALA SUNIL' },
  { sNo: 74, regNo: '24091A33M5', name: 'SHAIK SURAYYA KOUSAR' },
  { sNo: 75, regNo: '24091A33M6', name: 'ARIKE SURYA KUMAR' },
  { sNo: 76, regNo: '24091A33M7', name: 'BAILLA SUSHEEL KUMAR' },
  { sNo: 77, regNo: '24091A33M8', name: 'RAYAVARAM SUSHMA SREE' },
  { sNo: 78, regNo: '24091A33M9', name: 'PALLU SUSMITHA' },
  { sNo: 79, regNo: '24091A33N0', name: 'SHAIK TABASSUM' },
  { sNo: 80, regNo: '24091A33N1', name: 'PICHHIGUNTLA TARAKA RAMUDU' },
  { sNo: 81, regNo: '24091A33N2', name: 'MASEEDU TEJA' },
  { sNo: 82, regNo: '24091A33N3', name: 'PODILI THANSI PRIYA' },
  { sNo: 83, regNo: '24091A33N4', name: 'DASARI THULASIKRISHNA' },
  { sNo: 84, regNo: '24091A33N5', name: 'GUDIPATI UDAY SANTHOSH' },
  { sNo: 85, regNo: '24091A33N6', name: 'SEELAM UDAYA SREE' },
  { sNo: 86, regNo: '24091A33N7', name: 'KALINGIRI VAMSI KRISHNA' },
  { sNo: 87, regNo: '24091A33N8', name: 'POOJARI VANDANA' },
  { sNo: 88, regNo: '24091A33N9', name: 'SANNAPUREDDY VARA LAKSHMI' },
  { sNo: 89, regNo: '24091A33P0', name: 'T VARSHINI' },
  { sNo: 90, regNo: '24091A33P1', name: 'KURUVA VASANTHA' },
  { sNo: 91, regNo: '24091A33P2', name: 'MANDLA VASANTHI' },
  { sNo: 92, regNo: '24091A33P3', name: 'KAUKUNTLA VEDA PRIYA' },
  { sNo: 93, regNo: '24091A33P4', name: 'BANNURU VENKAT MADHU KOUSHIK' },
  { sNo: 94, regNo: '24091A33P5', name: 'KULLU VENKATA DINESH KUMAR' },
  { sNo: 95, regNo: '24091A33P6', name: 'PAIDIMARRI VENKATA HARSHITHA' },
  { sNo: 96, regNo: '24091A33P7', name: 'PASUPULETI VENKATA KOUSHIK' },
  { sNo: 97, regNo: '24091A33P8', name: 'JYOTHULA VENKATA MAHENDRA' },
  { sNo: 98, regNo: '24091A33P9', name: 'ONTEDDU VENKATA MUNI SRIJANA' },
  { sNo: 99, regNo: '24091A33Q0', name: 'POTHURAJU VENKATA NAGA PRAVALLIKA' },
  { sNo: 100, regNo: '24091A33Q1', name: 'MULINTI VENKATA POOJITHA' },
  { sNo: 101, regNo: '24091A33Q2', name: 'DEVARAPALLI VENKATA SUNANDINI' },
  { sNo: 102, regNo: '24091A33Q3', name: 'SABBELLA VENKATA SURENDRA REDDY' },
  { sNo: 103, regNo: '24091A33Q4', name: 'SIDDAVATAM VENKATESWARLU' },
  { sNo: 104, regNo: '24091A33Q5', name: 'KURUVA VENU KUMAR' },
  { sNo: 105, regNo: '24091A33Q6', name: 'KAVALI VENUGOPAL' },
  { sNo: 106, regNo: '24091A33Q7', name: 'CHAMALA VIJAY LINGESWARA REDDY' },
  { sNo: 107, regNo: '24091A33R0', name: 'RAMIREDDY VINEETHA' },
  { sNo: 108, regNo: '24091A33R1', name: 'KAMIREDDY VISHNUVARDHAN REDDY' },
  { sNo: 109, regNo: '24091A33R2', name: 'SOMALA VIVEK' },
  { sNo: 110, regNo: '24091A33R3', name: 'REDDY YASASWINI' },
  { sNo: 111, regNo: '24091A33R5', name: 'THARIGONDA YASWITHA' },
  { sNo: 112, regNo: '24091A33R6', name: 'YELUKURU SUMEDHA' },
  { sNo: 113, regNo: '24091A33R7', name: 'ANGADI YESHWINI' },
  { sNo: 114, regNo: '24091A33R8', name: 'PINJARI ZULEKHA' },
  { sNo: 115, regNo: '25095A3318', name: 'GORANTLA PRASANNA LAKSHMI' },
  { sNo: 116, regNo: '25095A3319', name: 'MUHAMMAD QUAYYUM SALEEM' },
  { sNo: 117, regNo: '25095A3320', name: 'GOLLA RAMYA' },
  { sNo: 118, regNo: '25095A3321', name: 'THAVALAM REDDY ROHITH' },
  { sNo: 119, regNo: '25095A3322', name: 'PASUVULA RISHI' },
  { sNo: 120, regNo: '25095A3323', name: 'PERUGU ROHINI' },
  { sNo: 121, regNo: '25095A3324', name: 'GUNDA SAI KRISHNA' },
  { sNo: 122, regNo: '25095A3325', name: 'CHOWDAM SASIDHAR' },
  { sNo: 123, regNo: '25095A3326', name: 'VADDI SOWMYASRI' },
  { sNo: 124, regNo: '25095A3327', name: 'JAMPANA SUBBA NARASIMHA REDDY' },
  { sNo: 125, regNo: '25095A3328', name: 'C SUDARSH' },
  { sNo: 126, regNo: '25095A3329', name: 'KAMPAMALLA SUNANDA' },
  { sNo: 127, regNo: '25095A3330', name: 'SYED VASEEM' },
  { sNo: 128, regNo: '25095A3331', name: 'BOYA VEERANJINEYULU' },
  { sNo: 129, regNo: '25095A3332', name: 'GAVIREDDY YASWANTH REDDY' },
  { sNo: 130, regNo: '22091A3337', name: 'BOYA PAVAN KUMAR' },
  { sNo: 131, regNo: '23091A3335', name: 'MOGALIPALLI RAM CHARAN TEJA' }
];

const AIML_FACULTY = [
  { code: 'FAC_AIML_01', name: 'Dr. G. Chandana Swathi', designation: 'Associate Professor', qualification: 'Ph.D', specialization: 'Cloud Computing & AI' },
  { code: 'FAC_AIML_02', name: 'Ms. D. Saraswathi', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Cloud Computing' },
  { code: 'FAC_AIML_03', name: 'Dr. Ch. Sri Lakshmi Prasanna', designation: 'Associate Professor', qualification: 'Ph.D', specialization: 'Cloud Computing & AI' },
  { code: 'FAC_AIML_04', name: 'Ms. E. Naveena', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Cloud Technologies' },
  { code: 'FAC_AIML_05', name: 'Dr. J. Avinash', designation: 'Associate Professor', qualification: 'Ph.D', specialization: 'Big Data Analytics & AI' },
  { code: 'FAC_AIML_06', name: 'Mrs. P. Priyanka', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Data Analytics' },
  { code: 'FAC_AIML_07', name: 'Mr. V. P. Hara Gopal', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Big Data Analytics & AI Applications' },
  { code: 'FAC_AIML_08', name: 'Mr. S. Kalim Peerulla Basha', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Full Stack AI Development' },
  { code: 'FAC_AIML_09', name: 'Mr. V. Raghavendra', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Full Stack Development & AI' },
  { code: 'FAC_AIML_10', name: 'Mrs. K. Jabeen', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Robot Operating System & AI' },
  { code: 'FAC_AIML_11', name: 'Dr. G. Chakrapani', designation: 'Professor', qualification: 'Ph.D', specialization: 'Robotics & Operating Systems' }
];

const AIML_SUBJECTS = [
  { code: 'AM601', name: 'Cloud Computing for AI', credits: 3 },
  { code: 'AM602', name: 'Big Data Analytics & AI Applications', credits: 3 },
  { code: 'AM603', name: 'Full Stack AI Development', credits: 3 },
  { code: 'AM604', name: 'Robot Operating System', credits: 3 }
];

/**
 * Subject to Faculty mapping configuration per Group
 * Capacity set to 70 for each faculty mapping (140 total capacity per course for 132 & 131 students)
 */
const AIML_MAPPINGS = [
  // Subject 1: Cloud Computing for AI
  { subject_code: 'AM601', faculty_name: 'Dr. G. Chandana Swathi', target_group: 'Group 1', capacity: 70 },
  { subject_code: 'AM601', faculty_name: 'Ms. D. Saraswathi', target_group: 'Group 1', capacity: 70 },
  { subject_code: 'AM601', faculty_name: 'Dr. Ch. Sri Lakshmi Prasanna', target_group: 'Group 2', capacity: 70 },
  { subject_code: 'AM601', faculty_name: 'Ms. E. Naveena', target_group: 'Group 2', capacity: 70 },

  // Subject 2: Big Data Analytics & AI Applications
  { subject_code: 'AM602', faculty_name: 'Dr. J. Avinash', target_group: 'Group 1', capacity: 70 },
  { subject_code: 'AM602', faculty_name: 'Mrs. P. Priyanka', target_group: 'Group 1', capacity: 70 },
  { subject_code: 'AM602', faculty_name: 'Dr. J. Avinash', target_group: 'Group 2', capacity: 70 },
  { subject_code: 'AM602', faculty_name: 'Mr. V. P. Hara Gopal', target_group: 'Group 2', capacity: 70 },

  // Subject 3: Full Stack AI Development
  { subject_code: 'AM603', faculty_name: 'Mr. S. Kalim Peerulla Basha', target_group: 'Group 1', capacity: 70 },
  { subject_code: 'AM603', faculty_name: 'Mr. V. Raghavendra', target_group: 'Group 1', capacity: 70 },
  { subject_code: 'AM603', faculty_name: 'Mr. S. Kalim Peerulla Basha', target_group: 'Group 2', capacity: 70 },
  { subject_code: 'AM603', faculty_name: 'Mr. V. Raghavendra', target_group: 'Group 2', capacity: 70 },

  // Subject 4: Robot Operating System
  { subject_code: 'AM604', faculty_name: 'Mrs. K. Jabeen', target_group: 'Group 1', capacity: 70 },
  { subject_code: 'AM604', faculty_name: 'Dr. G. Chakrapani', target_group: 'Group 1', capacity: 70 },
  { subject_code: 'AM604', faculty_name: 'Mrs. K. Jabeen', target_group: 'Group 2', capacity: 70 },
  { subject_code: 'AM604', faculty_name: 'Dr. G. Chakrapani', target_group: 'Group 2', capacity: 70 }
];

function seedAIMLData(databaseInstance) {
  const d = databaseInstance || db;
  const now = new Date().toISOString();

  console.log('=== [SEED AIML DATA] Starting complete data clear and AIML migration ===');

  withTransaction(() => {
    // 1. Wipe old selections, mappings, subjects, faculty, students, and student users
    d.exec('PRAGMA foreign_keys = OFF;');
    d.exec('DELETE FROM selections;');
    d.exec('DELETE FROM open_elective_registrations;');
    d.exec('DELETE FROM open_elective_faculty_assignments;');
    d.exec('DELETE FROM open_elective_subjects;');
    d.exec('DELETE FROM open_electives;');
    d.exec('DELETE FROM faculty_subject_mappings;');
    d.exec('DELETE FROM subjects;');
    d.exec('DELETE FROM faculty;');
    d.exec('DELETE FROM students;');
    d.exec("DELETE FROM users WHERE role = 'STUDENT';");
    d.exec('DELETE FROM selection_rounds;');
    d.exec('DELETE FROM email_logs;');
    d.exec('PRAGMA foreign_keys = ON;');

    console.log('[1/6] Cleared previous selections, mappings, subjects, faculty, and students.');

    // 2. Ensure administrator account exists
    const adminCheck = d.prepare("SELECT id FROM users WHERE role = 'ADMIN'").get();
    const adminHash = bcrypt.hashSync('deptaiml', 8);
    if (!adminCheck) {
      d.prepare("INSERT INTO users (username, password_hash, role, created_at) VALUES ('cseaiml@rgmcet.edu.in', ?, 'ADMIN', ?)").run(adminHash, now);
      console.log('[2/6] Created default administrator: cseaiml@rgmcet.edu.in');
    } else {
      d.prepare("UPDATE users SET username = 'cseaiml@rgmcet.edu.in', password_hash = ? WHERE id = ?").run(adminHash, adminCheck.id);
      console.log('[2/6] Administrator verified: cseaiml@rgmcet.edu.in');
    }

    // 3. Seed 11 AIML Faculty
    const insertFac = d.prepare(`
      INSERT INTO faculty (faculty_code, name, designation, qualification, specialization, email, phone, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, '', 'ACTIVE', ?, ?)
    `);
    for (const f of AIML_FACULTY) {
      const email = `${f.code.toLowerCase()}@rgmcet.edu.in`;
      insertFac.run(f.code, f.name, f.designation, f.qualification, f.specialization, email, now, now);
    }
    console.log(`[3/6] Seeded ${AIML_FACULTY.length} AIML Faculty members.`);

    // 4. Seed 4 Core AIML Subjects (Year 3, Sem 6)
    const insertSub = d.prepare(`
      INSERT INTO subjects (code, name, academic_year, semester, department, credits, status, created_at)
      VALUES (?, ?, 3, 6, 'Computer Science & Engineering (AI&ML)', ?, 'ACTIVE', ?)
    `);
    for (const s of AIML_SUBJECTS) {
      insertSub.run(s.code, s.name, s.credits, now);
    }
    console.log(`[4/6] Seeded ${AIML_SUBJECTS.length} Core AIML Subjects.`);

    // 5. Seed Faculty-Subject Mappings for Group A (Group 1) & Group B (Group 2)
    const insertMapping = d.prepare(`
      INSERT INTO faculty_subject_mappings (faculty_id, subject_id, academic_year, semester, capacity, target_group, status, created_at)
      VALUES (?, ?, 3, 6, ?, ?, 'ACTIVE', ?)
    `);
    for (const m of AIML_MAPPINGS) {
      const sub = d.prepare('SELECT id FROM subjects WHERE code = ?').get(m.subject_code);
      const fac = d.prepare('SELECT id FROM faculty WHERE name = ?').get(m.faculty_name);
      if (sub && fac) {
        insertMapping.run(fac.id, sub.id, m.capacity, m.target_group, now);
      } else {
        console.warn(`[Mapping Warning] Could not find subject ${m.subject_code} or faculty ${m.faculty_name}`);
      }
    }
    console.log(`[5/6] Seeded ${AIML_MAPPINGS.length} Faculty-Subject Mappings across Group A & Group B.`);

    // 6. Seed 263 Students (Group A: 132, Group B: 131)
    const insertUser = d.prepare(`
      INSERT INTO users (username, password_hash, role, created_at)
      VALUES (?, ?, 'STUDENT', ?)
    `);
    const insertStudent = d.prepare(`
      INSERT INTO students (user_id, reg_no, name, academic_year, semester, section, email, phone, status, created_at)
      VALUES (?, ?, ?, 3, 6, ?, ?, '', 'ACTIVE', ?)
    `);

    // Helper to insert a batch of students
    const seedStudentList = (list, groupSection) => {
      for (const s of list) {
        const cleanReg = s.regNo.trim().toUpperCase();
        const pwHash = bcrypt.hashSync(cleanReg, 8);
        const email = `${cleanReg.toLowerCase()}@rgmcet.edu.in`;
        const userRes = insertUser.run(cleanReg, pwHash, now);
        insertStudent.run(userRes.lastInsertRowid, cleanReg, s.name.trim(), groupSection, email, now);
      }
    };

    seedStudentList(GROUP_A_STUDENTS, 'Group 1');
    seedStudentList(GROUP_B_STUDENTS, 'Group 2');

    console.log(`[6/6] Seeded 263 Students: Group A (132), Group B (131).`);

    // 7. Seed Active Live Selection Rounds for Group A and Group B
    const insertRound = d.prepare(`
      INSERT INTO selection_rounds (name, academic_year, semester, target_group, start_time, end_time, status, created_at)
      VALUES (?, 3, 6, ?, ?, ?, 'ACTIVE', ?)
    `);
    const thirtyDaysLater = new Date(Date.now() + 30 * 86400000).toISOString();
    insertRound.run('III-II AIML Faculty Selection - Group A', 'Group 1', now, thirtyDaysLater, now);
    insertRound.run('III-II AIML Faculty Selection - Group B', 'Group 2', now, thirtyDaysLater, now);

    console.log('=== [SEED AIML DATA] Completed successfully. Live rounds are ACTIVE. ===');
  });
}

if (require.main === module) {
  seedAIMLData(db);
}

module.exports = {
  seedAIMLData,
  GROUP_A_STUDENTS,
  GROUP_B_STUDENTS,
  AIML_FACULTY,
  AIML_SUBJECTS,
  AIML_MAPPINGS
};

