/* SELAH — content pool 1: Rare Answer.
   Tier points: 1 = everyone says it, 3 = uncommon, 6 = rare, 10 = deep cut.
   Entry syntax:  Display=alias1,alias2@Reference   (alias and reference optional) */
window.RARE = [
{ q:"Name a book of the Bible", tag:"Books", books:true, tiers:{
  1:["Genesis","Exodus","Psalms=psalm","Proverbs","Matthew","Mark","Luke","John","Acts","Romans","Revelation"],
  3:["Isaiah","Job","Daniel","Jonah","Ruth","Esther","James","Hebrews","Galatians","Ephesians","Philippians","Joshua","Judges","Leviticus","Numbers","Deuteronomy","Jeremiah","Ezekiel","Ecclesiastes","Corinthians","Timothy","Peter","Nehemiah","Ezra","Samuel","Kings","Colossians"],
  6:["Hosea","Joel","Amos","Micah","Malachi","Zechariah","Haggai","Lamentations","Song of Songs=song of solomon,songs,canticles,song of songs","Titus","Thessalonians","Chronicles"],
  10:["Obadiah","Nahum","Habakkuk","Zephaniah","Philemon","Jude","2 John","3 John"] } },

{ q:"Name a person from the book of Genesis", tag:"Genesis", tiers:{
  1:["Adam","Eve","Noah","Abraham=abram","Cain","Abel","Isaac","Jacob=israel","Joseph"],
  3:["Sarah=sarai","Rebekah=rebecca","Rachel","Leah","Esau","Lot","Ishmael","Hagar","Benjamin","Judah","Reuben","Laban","Potiphar","Pharaoh","Melchizedek","Shem","Ham","Japheth","Seth","Enoch","Methuselah","Lamech"],
  6:["Tamar","Dinah","Simeon","Levi","Asenath","Keturah","Bilhah","Zilpah","Ephraim","Manasseh","Abimelech","Nimrod","Tubal-Cain=tubal cain","Jabal","Eliezer"],
  10:["Naamah","Peleg","Eber","Bethuel","Deborah","Enosh","Kenan","Adah","Zillah","Mehujael","Zibeon","Hamor","Shechem"] } },

{ q:"Name a king of Israel or Judah", tag:"Kings", tiers:{
  1:["David","Solomon","Saul"],
  3:["Hezekiah","Josiah","Ahab","Jeroboam","Rehoboam","Jehu","Asa","Jehoshaphat","Manasseh"],
  6:["Omri","Uzziah=azariah","Joash","Ahaz","Zedekiah","Jehoiakim","Jehoiachin","Baasha","Nadab","Elah","Zimri","Hoshea","Pekah","Menahem","Amaziah","Jotham","Abijah","Jehoram","Ahaziah","Athaliah"],
  10:["Shallum","Pekahiah","Amon","Jehoahaz","Ish-bosheth=ishbosheth,ish bosheth","Abijam","Jehoash","Zechariah"] } },

{ q:"Name a miracle or sign Jesus performed", tag:"Miracles", loose:true, tiers:{
  1:["Water into wine=wine,cana@John 2","Feeding the 5000=5000,five thousand,loaves,fed@John 6","Walking on water=walked on water,walking on water,water walk@Matthew 14","Raising Lazarus=lazarus@John 11","Calming the storm=storm,calmed@Mark 4","Healing the blind=blind,sight@John 9"],
  3:["Healing the paralytic=paralytic,paralyzed,through the roof,lowered@Mark 2","Ten lepers=lepers,leper,leprosy@Luke 17","Jairus' daughter=jairus,little girl@Mark 5","Bleeding woman=bleeding,hem,garment,issue of blood@Mark 5","Huge catch of fish=catch,153,nets@Luke 5","Widow of Nain's son=nain,widow@Luke 7","Demons into pigs=pigs,swine,legion,gerasene@Mark 5","Feeding the 4000=4000,four thousand,seven loaves@Mark 8"],
  6:["Coin in the fish's mouth=coin,temple tax,stater@Matthew 17","Withered hand=withered@Mark 3","Deaf-mute healed=ephphatha,deaf@Mark 7","Malchus' ear=malchus,ear@Luke 22","Pool of Bethesda=bethesda,38 years,thirty-eight@John 5","Peter's mother-in-law=mother-in-law,mother in law,fever@Mark 1","Centurion's servant=centurion@Matthew 8","Cursing the fig tree=fig tree,withered fig@Mark 11","Healing the bent woman=bent,crippled woman,eighteen years@Luke 13","Syrophoenician woman's daughter=syrophoenician,canaanite woman,crumbs@Mark 7"],
  10:["Blind man of Bethsaida=bethsaida,trees walking@Mark 8","Boy with an unclean spirit=epileptic,boy,mountain,transfiguration boy@Mark 9","Official's son healed from afar=nobleman,royal official,official's son@John 4","Man with dropsy=dropsy@Luke 14","Second great catch (153 fish)=153 fish,after resurrection@John 21","Healing in the pool of Siloam=siloam,clay@John 9"] } },

{ q:"Name a parable of Jesus", tag:"Parables", loose:true, tiers:{
  1:["Good Samaritan=samaritan@Luke 10","Prodigal Son=prodigal,lost son@Luke 15","The Sower=sower,soils,seed@Matthew 13","Lost Sheep=sheep@Luke 15","Mustard Seed=mustard@Matthew 13"],
  3:["Talents=talents,minas@Matthew 25","Ten Virgins=virgins,bridesmaids@Matthew 25","Wheat and Tares=tares,weeds,wheat@Matthew 13","Pearl of Great Price=pearl@Matthew 13","Hidden Treasure=treasure@Matthew 13","Lost Coin=coin@Luke 15","Workers in the Vineyard=vineyard,laborers@Matthew 20","Rich Fool=rich fool,barns@Luke 12","Persistent Widow=widow,unjust judge@Luke 18","Pharisee and Tax Collector=tax collector,pharisee@Luke 18","Wise and Foolish Builders=builders,rock,sand@Matthew 7","Unforgiving Servant=unforgiving,debt@Matthew 18","Great Banquet=banquet,wedding feast,feast@Luke 14","Leaven=leaven,yeast@Matthew 13"],
  6:["Dishonest Manager=manager,steward,shrewd@Luke 16","Rich Man and Lazarus=lazarus,rich man@Luke 16","Barren Fig Tree=fig tree@Luke 13","Two Sons=two sons@Matthew 21","Wicked Tenants=tenants,wicked tenants@Mark 12","Dragnet=net,dragnet@Matthew 13","Seed Growing Secretly=growing seed,secretly@Mark 4","Friend at Midnight=midnight,friend at midnight@Luke 11","Two Debtors=debtors,two debtors@Luke 7","Sheep and Goats=goats@Matthew 25"],
  10:["Tower Builder=tower@Luke 14","King Going to War=king going to war,king@Luke 14","Doorkeeper=doorkeeper,watching servants@Mark 13","Unworthy Servants=unworthy,servant's duty@Luke 17","Children in the Marketplace=marketplace@Matthew 11","Budding Fig Tree=budding@Luke 21","Lamp under a Basket=lamp,basket@Mark 4","New Wine in Old Wineskins=wineskins,wineskin@Luke 5"] } },

{ q:"Name one of the twelve disciples (or an apostle)", tag:"Apostles", tiers:{
  1:["Peter=simon peter,simon,cephas","John","James","Judas=judas iscariot"],
  3:["Andrew","Matthew=levi","Thomas=didymus","Philip","Paul=saul"],
  6:["Bartholomew=nathanael,nathaniel","Simon the Zealot=zealot","Thaddaeus=thaddeus,lebbaeus","Matthias","Barnabas"],
  10:["James son of Alphaeus=james the less,james alphaeus,alphaeus","Judas son of James=judas of james","Justus=joseph barsabbas,barsabbas","Junia=junias","Andronicus"] } },

{ q:"Name a woman of the Bible", tag:"Women", tiers:{
  1:["Mary","Eve","Sarah","Ruth","Esther"],
  3:["Rebekah","Rachel","Leah","Hannah","Deborah","Naomi","Martha","Bathsheba","Delilah","Jezebel","Elizabeth","Lydia","Miriam","Rahab","Hagar","Abigail"],
  6:["Tamar","Priscilla=prisca","Phoebe","Dorcas=tabitha","Jael","Huldah","Anna","Joanna","Salome","Susanna","Vashti","Michal","Zipporah","Orpah","Keturah","Gomer"],
  10:["Junia","Euodia","Syntyche","Chloe","Rhoda","Damaris","Bernice","Drusilla","Abishag","Shiphrah","Puah","Zeruiah","Athaliah","Lois","Eunice","Candace","Apphia","Claudia","Abihail","Mahlah","Noah's wife"] } },

{ q:"Name a mountain or hill in the Bible", tag:"Mountains", tiers:{
  1:["Sinai","Zion","Mount of Olives=olives,olivet","Calvary=golgotha","Ararat","Carmel"],
  3:["Moriah","Horeb","Nebo","Hermon","Gilboa","Tabor","Gerizim","Ebal","Mars Hill=areopagus"],
  6:["Hor","Pisgah","Seir","Lebanon","Mizpah","Gilead","Bashan","Moreh","Ephraim"],
  10:["Zalmon","Hachilah","Mount Perazim=perazim","Mount Zemaraim=zemaraim","Mount Halak=halak","Mount Baalah=baalah"] } },

{ q:"Name a prophet named in the Bible", tag:"Prophets", tiers:{
  1:["Isaiah","Jeremiah","Elijah","Daniel","Ezekiel","Samuel","Jonah","Moses"],
  3:["Elisha","Nathan","Amos","Hosea","Joel","Micah","Malachi","Habakkuk","Zechariah"],
  6:["Haggai","Nahum","Obadiah","Zephaniah","Gad","Huldah","Deborah","Agabus","Balaam","Ahijah","Micaiah","Miriam","John the Baptist=john baptist"],
  10:["Iddo","Oded","Shemaiah","Hanani","Jehu son of Hanani","Uriah son of Shemaiah","Eldad","Medad","Azariah son of Oded","Zechariah son of Jehoiada","Anna","Silas","Judas Barsabbas"] } },

{ q:"Give a title or name of Jesus", tag:"Names of Jesus", loose:true, tiers:{
  1:["Christ=christ","Messiah","Lord","Savior=saviour","Son of God","Son of Man","Lamb of God=lamb","Emmanuel=immanuel"],
  3:["Good Shepherd=shepherd","Light of the World=light","Bread of Life=bread","Prince of Peace","Alpha and Omega=alpha,omega","The Word=word,logos","Rabbi=teacher","King of Kings=king of kings,king","Lion of Judah=lion","Wonderful Counselor=counselor,counsellor","Mighty God","Everlasting Father","True Vine=vine","The Way=way","Resurrection and the Life=resurrection"],
  6:["Cornerstone=corner stone,cornerstone","Morning Star","Advocate","Mediator","High Priest","Last Adam=second adam,last adam","Firstborn","Root of Jesse=root","Branch","Bridegroom","The Door=door,gate","The Amen=amen","Rock","Chief Shepherd","Author and Perfecter=author,perfecter","Servant=servant"],
  10:["Faithful and True","Captain of Salvation=captain","Shiloh","Dayspring=sunrise,day spring,dawn","Image of the Invisible God=image","Pioneer","Horn of Salvation=horn","Rabboni","Ransom","Propitiation=atoning sacrifice,atonement","Desire of All Nations=desire","Apostle and High Priest=apostle","The Holy and Righteous One=righteous one,holy one","Firstfruits=first fruits"] } },

{ q:"Name something in the Tabernacle or Temple", tag:"Sanctuary", loose:true, tiers:{
  1:["Ark of the Covenant=ark","Altar=altar","Lampstand=menorah,lamp","The Veil=veil,curtain"],
  3:["Table of Showbread=showbread,bread of the presence,table","Mercy Seat=mercy","Laver=basin,laver","Altar of Incense=incense","Ten Commandments=tablets,commandments","Cherubim=cherub","Holy of Holies=most holy,holy place"],
  6:["Aaron's Rod=aaron's rod,rod that budded,rod","Jar of Manna=manna","Urim and Thummim=urim,thummim","Breastplate=breastplate","Ephod","Bronze Sea=sea,molten sea","Jachin and Boaz=jachin,boaz,pillars","Bronze Altar=burnt offering"],
  10:["Bells and pomegranates=bells,pomegranate","Goat-hair curtains=goat hair,goats' hair","Ram skins dyed red=ram skins","Snuffers and trays=snuffers","Gold plate 'Holy to the Lord'=plate,turban","Fire pans=fire pan,firepans","Acacia wood=acacia","Tent pegs and cords=pegs","Bronze mirrors=mirrors"] } },

{ q:"Name a place Paul traveled to", tag:"Paul's journeys", tiers:{
  1:["Rome","Damascus","Ephesus","Corinth","Athens","Jerusalem"],
  3:["Antioch","Philippi","Thessalonica","Galatia","Tarsus","Cyprus","Malta","Berea","Lystra","Derbe","Iconium","Troas"],
  6:["Miletus","Caesarea","Crete","Cenchreae","Perga","Paphos","Salamis","Neapolis","Amphipolis","Apollonia","Syracuse","Puteoli","Assos","Mitylene","Patara","Tyre","Sidon"],
  10:["Fair Havens","Three Taverns","Appii Forum","Regium","Kos","Rhodes","Cnidus","Cauda","Illyricum","Spain","Arabia","Attalia","Samothrace","Trogyllium","Myra","Lasea","Nicopolis"] } },

{ q:"Name a judge of Israel", tag:"Judges", tiers:{
  1:["Samson","Gideon","Deborah","Samuel"],
  3:["Ehud","Barak","Jephthah","Othniel","Eli"],
  6:["Shamgar","Tola","Jair","Ibzan","Elon","Abdon"],
  10:["Abimelech","Joel","Abijah","Jerubbaal"] } },

{ q:"Name a river, sea, or water place in the Bible", tag:"Waters", tiers:{
  1:["Jordan","Red Sea=reed sea","Sea of Galilee=galilee,lake of gennesaret,gennesaret,tiberias","Nile"],
  3:["Euphrates","Tigris=hiddekel","Dead Sea=salt sea","Kidron","Jabbok","Pool of Siloam=siloam","Mediterranean=great sea","Pool of Bethesda=bethesda"],
  6:["Kishon","Arnon","Cherith=kerith","Gihon","Abana","Pharpar","Chebar","Ulai","Marah","Meribah"],
  10:["Pishon","Spring of Harod=harod","Zered","Ahava","En Gedi","Waters of Nephtoah=nephtoah","Brook Besor=besor","Shihor","Waters of Merom=merom","Sea of Arabah=arabah","Wadi Zered"] } },

{ q:"Name an animal mentioned in the Bible", tag:"Animals", tiers:{
  1:["Lion","Lamb","Serpent=snake","Dove","Donkey=ass","Sheep"],
  3:["Fish","Raven","Ox=bull,oxen","Camel","Goat","Eagle","Wolf","Fox","Whale=great fish","Horse","Dog","Sparrow"],
  6:["Locust","Quail","Ram","Bear","Leopard","Hyena","Swine=pig","Dragon","Scorpion","Gnat","Frog","Owl","Deer=hart","Mule","Peacock"],
  10:["Behemoth","Leviathan","Coney=hyrax,rock badger","Jackal","Ostrich","Ibex","Gazelle","Cormorant","Pelican","Stork","Hoopoe","Onager=wild donkey","Heron","Kite","Cuckoo","Chameleon","Gecko","Lizard","Ant","Spider","Moth","Hornet"] } },

{ q:"Name a person Jesus healed, raised, or restored", tag:"People Jesus met", loose:true, tiers:{
  1:["Lazarus","Bartimaeus","Jairus' daughter=jairus","Blind man","Paralytic=paralyzed man"],
  3:["Malchus","Widow of Nain's son=nain","Peter's mother-in-law","Woman with bleeding=bleeding","Demon-possessed man=legion,gerasene","Centurion's servant=centurion","Leper","Ten lepers"],
  6:["Man at Bethesda=bethesda","Bent woman","Official's son=royal official,nobleman","Deaf man=deaf","Man with withered hand=withered","Syrophoenician's daughter"],
  10:["Man with dropsy","Blind man of Bethsaida=bethsaida","Epileptic boy=boy","Two blind men=two blind","Mute demoniac=mute","Man born blind=born blind","Woman caught in adultery=adultery"] } }
];
