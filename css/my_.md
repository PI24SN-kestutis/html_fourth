Selektorių skirtumai:

Įpėdinio („palikuonys“): .nav-menu li a – tarpas nurodo gilyn einančius elementus. Veikia bet kokiame lygyje esančius <a> elementus, kol jie yra .nav-menu viduje.

Klasės: .subtitle arba .sidebar-box – žymima tašku. Galima laisvai naudoti daug kartų visuose puslapiuose.

ID: #main-header arba #layout-container – žymima grotelėmis. Naudojamas tik vienam unikaliam elementui puslapyje ir turi žymiai didesnį prioritetą (specifiškumą) už klasę.

inherit paaiškinimas ir demonstravimas:

Ką reiškia: Priverčia elementą paveldėti savybę iš artimiausio tėvo.

Kur panaudota: Prie .btn-submit { font-family: inherit; }. Pagal nutylėjimą naršyklės mygtukams naudoja savo sisteminį šriftą, o ne tą, kurį nurodėme visam body. Su inherit mygtukas perima bendrą šriftą.

Kaip parodyti: Ištrinate žodį inherit stilių faile ir perkraunate puslapį – mygtuko šriftas iškart pasikeičia į standartinį.

!important paaiškinimas ir demonstravimas:

Ką reiškia: Tai taisyklė, kuri apeina įprastą kaskadų specifiškumo tvarką ir suteikia stiliui aukščiausią prioritetą.

Kur panaudota: Selektorius #layout-container .sidebar-box bando nustatyti pilką spalvą (#888888). Kadangi jis turi ID, įprastai jis nugalėtų klasę .sidebar-box. Tačiau prie .sidebar-box esantis color: #c5a059 !important; permuša ID selektorių ir tekstas tampa auksinis.

Kaip parodyti: Ištrinate !important – tekstas šoniniame bloke iškart tampa pilkas, nes įsigalioja ID taisyklė.

---SCHEMA---

body
├── header#main-header
├── nav
├── div#layout-container
│   ├── aside.sidebar
│   └── main.content-area
└── footer#main-footer