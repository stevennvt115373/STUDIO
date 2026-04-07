
import { GoogleGenAI } from "@google/genai";
import { B2BContent, B2BPostTopic } from "../types";

export const B2B_TOPICS: { value: B2BPostTopic; label: string }[] = [
  { value: 'ket-noi-nha-cung-cap', label: 'Kết nối nhà cung cấp vải' },
  { value: 'tim-nha-may-gia-cong', label: 'Tìm nhà may gia công' },
  { value: 'cong-suat-san-xuat', label: 'Công suất sản xuất' },
  { value: 'chat-luong-xuat-khau', label: 'Chất lượng xuất khẩu' },
  { value: 'xu-huong-thi-truong', label: 'Xu hướng thị trường' },
  { value: 'nguyen-lieu-vai-moi', label: 'Nguyên liệu vải mới' },
  { value: 'hop-tac-san-xuat', label: 'Hợp tác sản xuất' },
  { value: 'don-hang-xuat-khau', label: 'Đơn hàng xuất khẩu' },
];

const MOCK_CONTENTS: Record<string, B2BContent> = {
  'ket-noi-nha-cung-cap': {
    topic: 'ket-noi-nha-cung-cap',
    caption: `Bạn đang tìm kiếm nhà cung cấp vải chất lượng cao cho mùa hè 2026?

Chúng tôi kết nối trực tiếp với hơn 200+ nhà cung cấp vải từ các làng nghề truyền thống và nhà máy hiện đại tại Việt Nam, Trung Quốc, Hàn Quốc.

✅ Vải cotton, linen, chiffon, kaki, denim — đủ loại
✅ Số lượng từ 500m — phù hợp SME
✅ Mẫu thử trong 3–5 ngày làm việc
✅ Giá tốt nhất thị trường, có thể đàm phán

Liên hệ ngay để nhận báo giá và mẫu thử miễn phí! 👇`,
    hashtags: ['#B2BMayMặc', '#NhàCungCấpVải', '#NgànhMayMặc', '#KếtNốiDoanh Nghiệp', '#VảiChấtLượng', '#MayMặcViệtNam', '#FashionB2B'],
    imagePrompt: 'Professional B2B fashion fabric supplier showroom, colorful fabric rolls, Vietnamese textile factory interior, clean modern setting, business meeting atmosphere'
  },
  'tim-nha-may-gia-cong': {
    topic: 'tim-nha-may-gia-cong',
    caption: `Cần tìm nhà may gia công uy tín, đúng tiến độ, giá cạnh tranh?

Chúng tôi đang mở rộng mạng lưới đối tác gia công cho các thương hiệu thời trang trong và ngoài nước.

🏭 Công suất: 50.000 – 200.000 sản phẩm/tháng
✂️ Chuyên: áo sơ mi, quần âu, váy công sở, đồng phục
📋 ISO 9001:2015 – Đạt tiêu chuẩn xuất khẩu EU/US
⏱️ Giao hàng đúng hẹn 98%

Gửi yêu cầu kỹ thuật, nhận báo giá trong 24h! 📩`,
    hashtags: ['#NhàMayGiaCông', '#MayMặcViệtNam', '#GiaCôngMayMặc', '#B2BFashion', '#XuấtKhẩuMayMặc', '#FashionManufacturing'],
    imagePrompt: 'Professional Vietnamese garment factory, sewing machines in rows, workers in uniforms, modern manufacturing facility, clean and organized production floor'
  },
  'cong-suat-san-xuat': {
    topic: 'cong-suat-san-xuat',
    caption: `Thông báo mở rộng công suất sản xuất Quý 2/2026!

Sau 6 tháng đầu tư trang thiết bị, chúng tôi tự hào thông báo nâng công suất lên 150%:

🔹 Dây chuyền cắt CNC tự động mới nhất
🔹 300+ máy may công nghiệp Juki Nhật Bản
🔹 Phòng QC đạt chuẩn OEKO-TEX
🔹 Nhận đơn từ 1.000 sản phẩm trở lên

Đối tác hiện tại được ưu tiên đặt lịch sớm. Khách hàng mới liên hệ ngay để có slot tháng 5–6! 🗓️`,
    hashtags: ['#CôngSuấtSảnXuất', '#NhàMáyMayMặc', '#B2BMayMặc', '#GiaCôngMayMặc', '#FashionProduction', '#MadeInVietnam'],
    imagePrompt: 'Modern garment factory expansion, new industrial sewing machines, quality control station, professional manufacturing environment, Vietnamese fashion industry'
  },
  'chat-luong-xuat-khau': {
    topic: 'chat-luong-xuat-khau',
    caption: `Tự hào công bố: Đạt chứng nhận WRAP & OEKO-TEX Standard 100!

Đây là minh chứng cho cam kết của chúng tôi về chất lượng sản phẩm và trách nhiệm xã hội.

🏅 WRAP Certified — Tiêu chuẩn toàn cầu
🌿 OEKO-TEX Standard 100 — Vải an toàn cho da
📦 Đang cung cấp cho thương hiệu tại EU, Nhật, Hàn
💼 Sẵn sàng nhận đơn xuất khẩu số lượng lớn

Quý đối tác cần sản phẩm đạt chuẩn quốc tế — đây là lựa chọn đúng đắn! 🌍`,
    hashtags: ['#XuấtKhẩuMayMặc', '#WRAPCertified', '#OEKOTex', '#ChấtLượngQuốcTế', '#MayMặcViệtNam', '#FashionExport', '#B2BFashion'],
    imagePrompt: 'Fashion quality control inspection, certified garments with quality tags, professional QC team examining clothes, export ready fashion products, modern facility'
  },
  'xu-huong-thi-truong': {
    topic: 'xu-huong-thi-truong',
    caption: `5 xu hướng lớn định hình ngành may mặc B2B năm 2026:

1️⃣ Vải tái chế & thân thiện môi trường tăng 45% nhu cầu
2️⃣ Sản xuất nhỏ lẻ (small batch) ngày càng được ưa chuộng
3️⃣ Công nghệ 3D sampling cắt giảm 60% thời gian phát triển mẫu
4️⃣ Nearshoring — thương hiệu EU dịch chuyển sang Đông Nam Á
5️⃣ Minh bạch chuỗi cung ứng là yêu cầu bắt buộc

Bạn đã sẵn sàng thích nghi? Hãy kết nối để cùng bàn chiến lược! 📊`,
    hashtags: ['#XuHướngMayMặc2026', '#B2BFashion', '#NgànhMayMặc', '#FashionTrend', '#SustainableFashion', '#MayMặcViệtNam'],
    imagePrompt: 'Fashion industry trend analysis, modern textile design studio, fabric swatches and trend boards, professional fashion business environment, Vietnamese market'
  },
  'nguyen-lieu-vai-moi': {
    topic: 'nguyen-lieu-vai-moi',
    caption: `Giới thiệu BST vải mới nhất vừa về kho — Bộ sưu tập Hè 2026!

Vừa nhập về lô vải mới siêu đẹp từ Hàn Quốc và Ý:

🌸 Chiffon hoa nhí pastel — trendy, nhẹ mát
🖤 Linen lụa cao cấp — sang trọng, thấm hút tốt
💙 Cotton ripstop kỹ thuật — bền, chống nhăn
🤍 Modal blend — mềm mại, thân thiện da

Tất cả đã có sẵn mẫu thử. Số lượng có hạn — đặt mẫu ngay hôm nay! 🎁`,
    hashtags: ['#VảiMới', '#NhàCungCấpVải', '#VảiCaoKia', '#B2BMayMặc', '#FabricSupplier', '#NgànhMayMặc', '#Vải2026'],
    imagePrompt: 'High-end fabric collection display, colorful fabric swatches arranged beautifully, textile showroom with premium materials, Korean and Italian fabrics, elegant business presentation'
  },
  'hop-tac-san-xuat': {
    topic: 'hop-tac-san-xuat',
    caption: `Mở rộng đối tác sản xuất — Cùng nhau tăng trưởng bền vững!

Chúng tôi đang tìm kiếm các đối tác gia công vệ tinh để mở rộng năng lực phục vụ khách hàng:

🤝 Hỗ trợ kỹ thuật & đào tạo tay nghề
📐 Cung cấp rập mẫu và tài liệu kỹ thuật
💰 Thanh toán đúng hạn, minh bạch
📈 Đơn hàng ổn định 6–12 tháng/hợp đồng

Đặc biệt ưu tiên xưởng may tại Hà Nội, TP.HCM, Đà Nẵng, Bình Dương.

Gửi profile xưởng may của bạn để bắt đầu hợp tác! 📧`,
    hashtags: ['#HợpTácSảnXuất', '#XưởngMay', '#B2BMayMặc', '#ĐốiTácSảnXuất', '#GiaCôngMayMặc', '#MayMặcViệtNam'],
    imagePrompt: 'Business partnership handshake in fashion industry setting, two professionals reviewing fabric samples together, collaborative manufacturing environment, Vietnamese fashion business'
  },
  'don-hang-xuat-khau': {
    topic: 'don-hang-xuat-khau',
    caption: `Thông báo nhận đơn hàng xuất khẩu mùa Thu/Đông 2026!

Chúng tôi đang tiếp nhận đơn hàng từ thương hiệu quốc tế cho mùa TĐ 2026:

🌍 Thị trường: EU, US, Nhật Bản, Hàn Quốc, Úc
📦 MOQ: 500 sản phẩm/mã hàng
⏰ Lead time: 45–60 ngày kể từ khi duyệt mẫu
✅ FOB, CIF — linh hoạt theo yêu cầu

Deadline nhận đơn: 30/04/2026

Liên hệ ngay để đảm bảo slot sản xuất! Số lượng có hạn. 🚢`,
    hashtags: ['#ĐơnHàngXuấtKhẩu', '#FashionExport', '#MayMặcViệtNam', '#XuấtKhẩuMayMặc', '#B2BFashion', '#MadeInVietnam', '#GlobalFashion'],
    imagePrompt: 'Fashion export logistics, packaged garments ready for shipping, international trade scene, professional packing facility, Vietnamese fashion export operation'
  }
};

export const generateB2BContent = async (topic: B2BPostTopic | string): Promise<B2BContent> => {
  const apiKey = process.env.API_KEY;
  const topicLabel = B2B_TOPICS.find(t => t.value === topic)?.label || topic;

  if (!apiKey) {
    // Mock mode: return pre-written content
    const mock = MOCK_CONTENTS[topic] || MOCK_CONTENTS['ket-noi-nha-cung-cap'];
    return { ...mock, topic };
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `Bạn là chuyên gia marketing B2B cho ngành may mặc Việt Nam.

Viết 1 bài đăng Facebook chuyên nghiệp về chủ đề: "${topicLabel}"

Yêu cầu nội dung:
- Phong cách: Chuyên nghiệp, thân thiện, thu hút đối tác B2B
- Độ dài: 120–180 từ tiếng Việt
- Có số liệu thực tế hoặc ví dụ cụ thể (có thể tưởng tượng nhưng hợp lý)
- Dùng emoji phù hợp (4–6 emoji, không lạm dụng)
- Có call-to-action rõ ràng cuối bài
- KHÔNG dùng link, KHÔNG mention tên công ty cụ thể
- Phù hợp cộng đồng doanh nghiệp ngành may mặc

Yêu cầu imagePrompt:
- Mô tả ảnh minh họa cho bài đăng (tiếng Anh)
- Phong cách: professional commercial photography, B2B fashion industry
- Chi tiết: góc chụp, màu sắc chủ đạo, bối cảnh, cảm xúc

Trả về JSON hợp lệ:
{
  "caption": "nội dung bài đăng đầy đủ",
  "hashtags": ["#Tag1", "#Tag2", "#Tag3", "#Tag4", "#Tag5", "#Tag6", "#Tag7"],
  "imagePrompt": "English image description for AI generation"
}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: prompt,
    config: { responseMimeType: "application/json" }
  });

  const text = response.text || '{}';
  let parsed: any = {};
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = {};
  }

  return {
    topic,
    caption: parsed.caption || '',
    hashtags: parsed.hashtags || [],
    imagePrompt: parsed.imagePrompt || `Professional B2B fashion industry image about ${topicLabel}`
  };
};

export const generateB2BImage = async (imagePrompt: string): Promise<string | null> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return null;

  const ai = new GoogleGenAI({ apiKey });

  const fullPrompt = `${imagePrompt}. Style: clean professional commercial photography, no text overlay, no watermarks, high quality, 4K, suitable for Facebook business post.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: fullPrompt,
      config: {
        imageConfig: { aspectRatio: "4:3" }
      }
    });

    const part = response.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData);
    if (part?.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
    return null;
  } catch (e) {
    console.error("B2B image generation error:", e);
    return null;
  }
};
