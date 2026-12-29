/* Rare Answer bank, part 3: simple but fun "constraint" prompts (letter counts, starting letters, "something in the book of...", prayer requests, jobs, ...). */
(function(){
const NAMES={
 1:"Adam,Eve,Cain,Abel,Noah,Abraham,Sarah,Isaac,Jacob,Esau,Joseph,Moses,Aaron,Joshua,David,Solomon,Samuel,Saul,Ruth,Esther,Daniel,Jonah,Elijah,Elisha,Isaiah,Jeremiah,Job,Mary,Jesus,John,Peter,Paul,James,Judas,Matthew,Luke,Mark,Thomas,Andrew,Philip,Martha,Lazarus,Rebecca,Rachel,Leah,Samson,Delilah,Goliath,Gideon,Hannah,Naomi,Miriam,Pilate,Herod,Stephen,Timothy,Barnabas",
 3:"Levi,Seth,Jude,Anna,Boaz,Amos,Joel,Ezra,Enoch,Hagar,Silas,Titus,Lydia,Hosea,Micah,Rahab,Haman,Simon,Uriah,Nahum,Reuben,Simeon,Josiah,Jairus,Jethro,Eunice,Phoebe,Nathan,Absalom,Tabitha,Ananias,Zebedee,Jezebel,Ishmael,Ephraim,Jonathan,Benjamin,Manasseh,Mordecai,Nehemiah,Zechariah,Hezekiah,Bathsheba,Zipporah,Nicodemus,Zacchaeus,Cornelius,Caiaphas,Ahab,Laban,Habakkuk,Zephaniah,Haggai,Malachi,Obadiah,Jephthah,Rehoboam,Jeroboam,Nebuchadnezzar,Pharaoh,Lot,Ehud",
 6:"Omri,Obed,Onan,Enos,Jair,Uzza,Tola,Cush,Ahaz,Jehu,Lois,Nadab,Abner,Hiram,Rhoda,Tamar,Dinah,Gomer,Elihu,Eliab,Asher,Achan,Barak,Zadok,Zimri,Amnon,Naboth,Lamech,Zilpah,Bilhah,Sisera,Gehazi,Manoah,Bildad,Zophar,Dorcas,Jotham,Uzziah,Rizpah,Aquila,Hezron,Baruch,Eliezer,Bezalel,Abishai,Amaziah,Ahaziah,Azariah,Elkanah,Meshach,Malchus,Eliphaz,Shadrach,Abednego,Priscilla,Gamaliel,Tychicus,Onesimus,Epaphras,Apollos,Demas,Tertius,Eutychus,Agabus,Zerubbabel,Joab,Eli,Ammon,Moab,Hophni,Phinehas,Jehoiada,Jehoshaphat,Athaliah,Abimelech,Melchizedek,Mephibosheth,Ittai,Hadad,Naaman,Hazael,Ahasuerus,Vashti,Mahlon,Chilion,Orpah,Jochebed,Ahijah,Elimelech,Abigail,Michal,Ahinoam,Rizpah",
 10:"Agag,Gera,Kish,Elon,Puah,Abda,Bela,Jada,Abihu,Ethan,Heman,Jabin,Jabez,Eglon,Hamor,Kenaz,Hushai,Shimei,Nahash,Tobiah,Hoshea,Shaphan,Jehoash,Jehoram,Hamutal,Abiezer,Ziba,Eber,Jehudi,Ahitub,Hobab,Shiphrah,Ahimaaz,Jaazaniah,Hananiah,Gedaliah,Shealtiel,Ithamar,Eleazar,Korah,Dathan,Abiram,Nabal,Joiada,Eliashib,Sanballat,Geshem,Rehum,Shimshai,Hanani,Kenan,Mahalalel,Jared,Methuselah,Enosh,Peleg,Serug,Nahor,Terah,Haran,Reu,Zoar,Hagri,Jahaziel,Zedekiah,Jehoiakim,Jehoiachin,Shallum,Menahem,Pekah,Pekahiah,Tiglath-pileser,Shalmaneser,Sennacherib,Esarhaddon,Evil-merodach,Belshazzar,Darius,Cyrus,Artaxerxes"
};
const T=Object.keys(NAMES).map(Number),seen=new Set(),M=[];
T.forEach(t=>NAMES[t].split(',').forEach(n=>{n=n.trim();if(n&&!seen.has(n.toLowerCase())){seen.add(n.toLowerCase());M.push({n,t,l:n.replace(/[^a-z]/gi,'').length})}}));
function build(list,q,tag,where){
  const tiers={1:[],3:[],6:[],10:[]};list.forEach(x=>tiers[x.t].push(x.n));
  const ok=tiers[1].length>=2&&tiers[3].length>=3&&tiers[6].length>=3&&tiers[10].length>=3;
  return ok?{q,tag,where,tiers}:null;
}
const out=[];
const W=["Numbers 13","1 Chronicles 1","1 Chronicles 3","Romans 16","2 Timothy 4"];
[4,5,6,7,8,9].forEach(n=>{const d=build(M.filter(x=>x.l===n),'Name a person in the Bible with a '+n+'-letter name','Names '+n,W);if(d)out.push(d)});
['A','B','E','H','J','M','S','Z'].forEach(c=>{const d=build(M.filter(x=>x.n[0]===c),'Name a person in the Bible whose name starts with '+c,'Starts '+c,W);if(d)out.push(d)});
out.push(
{ q:"Name something people often ask to be prayed for", tag:"Prayer requests", where:["Philippians 4","Ephesians 1","Colossians 1","1 Timothy 2","James 5"], tiers:{
  1:["Health=healing,good health","Family","Guidance=direction","Peace","Strength","Protection=safety","Wisdom","Work=job,career","Finances=money,provision","Comfort"],
  3:["Marriage","Children=kids","Salvation=salvation of loved ones","Travel=safe travels","Exams=school,studies","Faith","Patience","Hope","Joy","Courage","Forgiveness","Grief","Anxiety=worry","Friends","The church=church","Healing of the sick=sick"],
  6:["Unity","Leaders=government,rulers,authorities,president","Missionaries","Enemies=those who hurt us","The persecuted church=persecuted believers,persecuted christians","Boldness","Humility","Purity","Repentance","Thankfulness=gratitude","Self-control","Endurance=perseverance","Open doors","Neighbors","Unsaved friends","Wayward children=prodigal children,prodigals","Orphans","Widows","The poor","New believers","Pastors"],
  10:["Love to abound=love to overflow","Knowledge of his will=knowing god's will","A quiet life=peaceful life,quiet and peaceable life","The word to spread=gospel to spread,spread of the word","Those in prison=prisoners","Elders","A worthy walk=to walk worthy","Eyes to be opened=open eyes,spiritual eyes","Mercy","Spiritual armor","Rain","The harvest","Fruitfulness","The kingdom to come"] } },
{ q:"Name something in the book of Joshua that is not a person", tag:"Joshua things", where:["Joshua 2","Joshua 5","Joshua 7","Joshua 9","Joshua 10"], tiers:{
  1:["Jericho","The Jordan=jordan river","Walls=the walls,city walls","The ark=ark of the covenant,ark","Trumpets=trumpet,shofar,rams horns,rams' horns","Canaan","The promised land=promised land"],
  3:["Ai","Gilgal","Scarlet cord=red cord,scarlet thread,red thread,cord","Twelve stones=stones,memorial stones","Hailstones=hail","The sun standing still=sun,sun stood still","Manna","Gibeon","Shiloh","Hebron","Shechem","Spies=spy"],
  6:["Mount Ebal=ebal","Mount Gerizim=gerizim","Valley of Achor=achor","Aijalon","Hazor","Lachish","Makkedah","Cities of refuge=refuge cities","Levitical cities","Arabah=salt sea,dead sea","Lots=allotments,tribal allotments","A cave=cave","Rahab's house=house on the wall,rahabs house","Mount Hermon=hermon","Beth-horon=beth horon","The Gibeonite treaty=gibeonite treaty,treaty"],
  10:["Flint knives=flint","Roasted grain=parched grain","Moldy bread=old bread,dry bread","Worn-out wineskins=old wineskins,wineskins","A robe from Shinar=babylonian robe,babylonian garment,robe,shinar","A wedge of gold=gold wedge,wedge","The Book of Jashar=jashar","The altar of witness=altar of witness","Hornets","Timnath-serah=timnath serah","Kiriath-arba=kiriath arba","Shittim","Debir","Libnah","Jarmuth","Eglon","Gezer","Waters of Merom=merom","Beth Aven","Uncut stones=altar of uncut stones"] } },
{ q:"Name something in the book of Exodus that is not a person", tag:"Exodus things", where:["Exodus 13","Exodus 15","Exodus 16","Exodus 25","Exodus 28"], tiers:{
  1:["The Red Sea=red sea","Burning bush","Passover=passover lamb","Manna","Mount Sinai=sinai","Ten Commandments=commandments","Golden calf=calf","Tabernacle","The Nile=nile","Staff=rod,moses staff"],
  3:["Quail","Bitter water=marah","Water from the rock=rock","Ark of the covenant=ark","Veil=curtain","Lampstand=menorah","Bronze basin=laver","Altar of incense","Pillar of cloud=cloud,pillar of fire,fire","Frogs","Locusts","Hail","Darkness","Basket of reeds=basket,bulrushes","Hyssop"],
  6:["Rephidim","Elim","Succoth","Etham","Pi-hahiroth=pi hahiroth","Goshen","Rameses=raamses","Pithom","Wilderness of Shur=shur","Wilderness of Sin=sin","Massah","Meribah","Horeb","Acacia wood=acacia","Ephod","Breastpiece=breastplate","Urim and Thummim=urim","Showbread=bread of the presence,shewbread","Mercy seat","Cherubim=cherubs","Gnats=lice","Flies","Boils","Plague on livestock=livestock,cattle"],
  10:["Baal-zephon=baal zephon","Migdol","Twelve springs=twelve springs and seventy palms,seventy palms","Omer","Tent of meeting","Goat hair curtains=goat hair","Red ram skins=ram skins dyed red,ram skins","Horns of the altar=horns","Sea of reeds","Bronze laver stand","Sapphire pavement","Turban=holy crown,gold plate","Pomegranates=pomegranate bells","Onyx stones=onyx","Tablets of stone=tablets","Spice=sweet spices","Sabbath double portion=double portion"] } },
{ q:"Name something Jesus calls himself", tag:"I am", where:["John 6","John 8","John 10","John 15","Revelation 22"], tiers:{
  1:["Bread of life=the bread of life,bread","Light of the world=light"],
  3:["Good shepherd=the good shepherd,shepherd","The way=the truth,the life,way truth and life","Resurrection and the life=resurrection","Son of God","Son of Man"],
  6:["True vine=the vine,vine","The door=the gate,gate,door of the sheep","Living water=water of life","Living bread=bread from heaven","Messiah=christ","Lord of the sabbath=lord of sabbath","Teacher=rabbi"],
  10:["Alpha and Omega=the alpha and the omega,alpha and the omega","Morning star=bright morning star,bright and morning star","First and the last=the first and the last","The Amen=amen","Root of David=root and offspring of david","Faithful witness","Cornerstone=the cornerstone","The I Am=i am","Lamb of God=lamb","Bridegroom","Servant","Prince of peace"] } },
{ q:"Name a job or trade mentioned in the Bible", tag:"Jobs", where:["Genesis 40","Exodus 1","Nehemiah 3","Acts 9","Acts 18"], tiers:{
  1:["Shepherd","Fisherman=fisher","Carpenter","Farmer=farmer,sower","King","Priest","Soldier"],
  3:["Tax collector=tax-collector,publican","Tentmaker=tent maker","Physician=doctor","Potter","Judge","Prophet","Servant","Slave","Teacher","Scribe","Builder=mason","Merchant"],
  6:["Weaver","Cupbearer","Baker","Midwife","Gatekeeper=doorkeeper,porter","Goldsmith=silversmith","Tanner","Seller of purple=seller of purple cloth,purple seller","Centurion","Magician=sorcerer","Singer=musician,harpist","Watchman=sentry","Steward","Governor","Prison guard=jailer,jailor","Lawyer","Orator","Vinedresser=vine dresser","Treasurer","Interpreter"],
  10:["Perfumer=apothecary","Embroiderer","Stonecutter","Carver","Armorbearer=armor bearer,armour bearer","Charioteer","Spy","Barber","Fuller","Money changer=moneychanger","Recorder",,"Reaper=gleaner","Snake charmer=charmer","Brickmaker=brick maker","Fowler=bird catcher","Fortune-teller=diviner,soothsayer"] } },
{ q:"Name someone who saw the risen Jesus", tag:"Resurrection witnesses", where:["Matthew 28","Mark 16","Luke 24","John 20","1 Corinthians 15"], tiers:{
  1:["Mary Magdalene=mary","Peter=simon peter,cephas","Thomas","John"],
  3:["The eleven=disciples,the disciples","Cleopas","James=jesus brother james","The women=women","Paul=saul","Nathanael=bartholomew"],
  6:["Mary the mother of James=mary mother of james,other mary","Salome","Joanna","The five hundred=500,more than 500,five hundred brothers","Two disciples on the road=road to emmaus,emmaus disciples","The apostles=all the apostles","Andrew","Philip","Matthew"],
  10:["Zebedee's sons=sons of zebedee","Peter and John=john and peter","Seven disciples at the lake=seven disciples","Nine others","Matthias","Joseph called Barsabbas=barsabbas","Susanna","The guards=roman guards","The eleven and those with them","Stephen"] } },
{ q:"Name a young person in the Bible", tag:"Young people", where:["1 Samuel 3","1 Samuel 17","2 Kings 5","2 Kings 11","Acts 20"], tiers:{
  1:["David","Samuel","Joseph","Timothy"],
  3:["Josiah","Isaac","Daniel","Jeremiah","Solomon","Moses","Mary","Esther","Jesus"],
  6:["Joash=jehoash","Uzziah=azariah","Eutychus","The boy with five loaves=boy with loaves,boy with the loaves","Naaman's servant girl=little girl,servant girl,israelite girl","Jairus' daughter=jairus daughter","John Mark=mark","Ishmael","Benjamin","Jonathan","Shadrach","Abednego","Meshach"],
  10:["Manasseh","Jehoiachin","Hananiah","Mishael","Abishag","Rhoda"] } }
);
window.RARE=window.RARE.concat(out);
})();
