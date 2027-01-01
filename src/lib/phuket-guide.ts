export const kinds = {
  beach: { en: "Beaches", th: "ชายหาด" },
  culture: { en: "Heritage", th: "ย่านเก่าและวัด" },
  view: { en: "Viewpoints", th: "จุดชมวิว" },
};

type Localized = { en: string; th: string };
type Place = {
  id: string;
  kind: keyof typeof kinds;
  name: Localized;
  area: Localized;
  rentals: Localized & { path: string };
  introduction: Localized;
  tip: Localized;
  source: string;
  point: [number, number];
  photo: { file: string; author: string; version: "3.0" | "4.0" };
};

export const places: Place[] = [
  {
    id: "banana",
    rentals: { en: "Sakhu", th: "สาคู", path: "thalang/sakhu" },
    kind: "beach",
    name: { en: "Banana Beach", th: "หาดบานาน่า" },
    area: { en: "Nai Thon · Northwest coast", th: "ในทอน · ฝั่งตะวันตกเฉียงเหนือ" },
    introduction: {
      en: "A short stretch of sand between Nai Thon and Bang Tao, with rocks at the edges and trees close to the water. Start at the north end and walk south along the bay.",
      th: "หาดเล็กระหว่างในทอนกับบางเทา มีโขดหินตามปลายหาดและแนวไม้ชิดทะเล เริ่มเดินจากด้านเหนือแล้วเลียบอ่าวลงไปทางใต้",
    },
    tip: {
      en: "Check the map pin before you set off. This beach is on Phuket itself. The other Banana Beach is a boat ride away on Ko He.",
      th: "เช็กหมุดก่อนออกเดินทาง หาดนี้อยู่บนเกาะภูเก็ต ส่วนหาดบานาน่าอีกแห่งอยู่ที่เกาะเฮ ต้องนั่งเรือไป",
    },
    source: "https://www.phuket101.net/banana-beach/",
    point: [98.27649, 8.04206],
    photo: { file: "Banana_beach_Phuket_2017_-_01.jpg", author: "Anton Zelenov", version: "4.0" },
  },
  {
    id: "town",
    rentals: { en: "Talat Yai", th: "ตลาดใหญ่", path: "phuket-town/talat-yai" },
    kind: "culture",
    name: { en: "Phuket Old Town", th: "เมืองเก่าภูเก็ต" },
    area: { en: "Thalang Road · Phuket Town", th: "ถนนถลาง · ตัวเมืองภูเก็ต" },
    introduction: {
      en: "The narrow shophouses along Thalang Road run deep into the block. Look up at their upper floors for arched windows and the pastel façades of Phuket’s tin trading years.",
      th: "ตึกแถวบนถนนถลางมีหน้าร้านแคบแต่ลึกเข้าไปในบล็อก ลองมองขึ้นไปที่ชั้นบน จะเห็นหน้าต่างโค้งและสีพาสเทลของอาคารจากยุคค้าดีบุก",
    },
    tip: {
      en: "Turn onto Yaowarat Road and continue to Dibuk Road to compare the shopfronts with the old mansions.",
      th: "เลี้ยวเข้าถนนเยาวราชแล้วเดินต่อไปถนนดีบุก ลองเทียบหน้าตึกแถวกับคฤหาสน์เก่าในย่านเดียวกัน",
    },
    source: "https://en.wikivoyage.org/wiki/Phuket_Town",
    point: [98.38999, 7.88471],
    photo: { file: "Thalang_Road,_Old_Phuket_Town.jpg", author: "Christophe95", version: "4.0" },
  },
  {
    id: "cape",
    rentals: { en: "Rawai", th: "ราไวย์", path: "phuket-town/rawai" },
    kind: "view",
    name: { en: "Phromthep Cape", th: "แหลมพรหมเทพ" },
    area: { en: "Rawai · South coast", th: "ราไวย์ · ฝั่งใต้" },
    introduction: {
      en: "South of Rawai, a rocky headland stretches into the Andaman Sea. The upper viewpoint looks out over the cape and is a popular place to watch the sunset.",
      th: "ปลายแหลมหินทางใต้ของราไวย์ยื่นออกไปในทะเลอันดามัน จากจุดชมวิวด้านบนจะมองเห็นแนวแหลมชัดเจน ช่วงเย็นคนมักมารอดูพระอาทิตย์ตก",
    },
    tip: {
      en: "Look for the lighthouse near the viewpoint. For another stop on this coast, follow the road towards Ya Nui Beach.",
      th: "แวะดูประภาคารใกล้จุดชมวิว ถ้าอยากเที่ยวฝั่งนี้ต่อ ให้ไปตามถนนมุ่งหน้าหาหาดยะนุ้ย",
    },
    source: "https://en.wikivoyage.org/wiki/Rawai",
    point: [98.30339, 7.75887],
    photo: { file: "Promthep_Cape_Phuket.jpg", author: "Christophe95", version: "4.0" },
  },
  {
    id: "Wat_Chalong",
    rentals: { en: "Chalong", th: "ฉลอง", path: "phuket-town/chalong" },
    kind: "culture",
    name: { en: "Wat Chalong", th: "วัดฉลอง" },
    area: { en: "Chalong · Southern Phuket", th: "ฉลอง · ภูเก็ตตอนใต้" },
    introduction: {
      en: "Wat Chalong, also called Wat Chaiyathararam, is a working Buddhist temple. The prayer hall houses statues of revered monks. The tall chedi stands in a separate building.",
      th: "วัดฉลอง หรือวัดไชยธาราราม เป็นวัดที่ชาวภูเก็ตยังมาทำบุญกัน ในวิหารมีรูปหล่อพระเกจิ ส่วนพระมหาธาตุเจดีย์ตั้งอยู่แยกออกไป",
    },
    tip: {
      en: "Cover your shoulders and knees. Leave your shoes outside the prayer hall.",
      th: "สวมเสื้อปิดไหล่และกางเกงหรือกระโปรงคลุมเข่า ถอดรองเท้าก่อนเข้าวิหาร",
    },
    source: "https://www.phuket101.net/wat-chalong/",
    point: [98.33613, 7.84638],
    photo: { file: "Wat_Chalong.jpg", author: "Gossipguy", version: "3.0" },
  },
  {
    id: "kata",
    rentals: { en: "Karon", th: "กะรน", path: "phuket-town/karon" },
    kind: "beach",
    name: { en: "Kata Beach", th: "หาดกะตะ" },
    area: { en: "Kata Yai · West coast", th: "กะตะใหญ่ · ฝั่งตะวันตก" },
    introduction: {
      en: "The larger of two neighbouring bays south of Karon, Kata Yai is the beach most maps label simply as Kata. A rocky headland separates it from Kata Noi.",
      th: "กะตะใหญ่เป็นอ่าวที่ใหญ่กว่าในสองอ่าวทางใต้ของกะรน แผนที่มักใช้ชื่อว่าหาดกะตะ มีแหลมหินคั่นระหว่างหาดนี้กับกะตะน้อย",
    },
    tip: {
      en: "To see both bays, take the road over the hill at the southern end of Kata Yai towards Kata Noi.",
      th: "ถ้าอยากเห็นทั้งสองอ่าว ให้ใช้ถนนขึ้นเนินทางใต้ของหาดกะตะใหญ่ไปหาดกะตะน้อย",
    },
    source: "https://en.wikivoyage.org/wiki/Kata",
    point: [98.297, 7.82],
    photo: { file: "Kata_Beach,_Phuket.jpg", author: "Ken Eckert", version: "4.0" },
  },
  {
    id: "PatongBeach",
    rentals: { en: "Patong", th: "ป่าตอง", path: "kathu/patong" },
    kind: "beach",
    name: { en: "Patong Beach", th: "หาดป่าตอง" },
    area: { en: "Patong · West coast", th: "ป่าตอง · ฝั่งตะวันตก" },
    introduction: {
      en: "The beach follows a long curve along Phuket’s west coast. Restaurants and hotels line the streets behind the sand, with Bangla Road running inland from the beachfront.",
      th: "แนวหาดโค้งยาวอยู่ทางตะวันตกของภูเก็ต ถัดจากหาดเป็นถนนที่มีร้านอาหารและโรงแรมเรียงราย ถนนบางลาตัดจากถนนเลียบหาดเข้าไปในตัวเมืองป่าตอง",
    },
    tip: {
      en: "Use the beach end of Bangla Road as a meeting point if you are coming from different parts of Patong.",
      th: "ถ้ามาจากคนละฝั่งของป่าตอง ลองนัดกันที่ปากซอยบางลาด้านถนนเลียบหาด",
    },
    source: "https://en.wikivoyage.org/wiki/Patong",
    point: [98.296, 7.894],
    photo: { file: "PatongBeach.jpg", author: "Dvanderven", version: "3.0" },
  },
];
