
import { FacebookConfig, FacebookPostResult } from "../types";

const FB_GRAPH_VERSION = 'v19.0';
const FB_BASE_URL = `https://graph.facebook.com/${FB_GRAPH_VERSION}`;

/**
 * Chuyển base64 thành Blob để upload ảnh lên Facebook
 */
const base64ToBlob = (base64: string, mimeType = 'image/png'): Blob => {
  const clean = base64.replace(/^data:image\/\w+;base64,/, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
};

/**
 * Đăng bài kèm ảnh lên Facebook (personal feed hoặc page)
 * Dùng /photos endpoint với multipart form-data
 */
const postWithPhoto = async (
  endpoint: string,
  accessToken: string,
  message: string,
  imageBase64: string
): Promise<FacebookPostResult> => {
  const blob = base64ToBlob(imageBase64);
  const form = new FormData();
  form.append('source', blob, 'b2b-fashion.png');
  form.append('message', message);
  form.append('access_token', accessToken);

  const res = await fetch(`${endpoint}/photos`, { method: 'POST', body: form });
  const data = await res.json();

  if (data.error) {
    return { success: false, error: `[FB ${data.error.code}] ${data.error.message}` };
  }

  const rawId: string = data.post_id || data.id || '';
  const postUrl = rawId
    ? `https://www.facebook.com/${rawId.replace('_', '/posts/')}`
    : 'https://www.facebook.com';

  return { success: true, postId: rawId, postUrl };
};

/**
 * Đăng bài chỉ text lên Facebook feed
 */
const postTextOnly = async (
  endpoint: string,
  accessToken: string,
  message: string
): Promise<FacebookPostResult> => {
  const res = await fetch(`${endpoint}/feed`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, access_token: accessToken })
  });
  const data = await res.json();

  if (data.error) {
    return { success: false, error: `[FB ${data.error.code}] ${data.error.message}` };
  }

  const rawId: string = data.id || '';
  const postUrl = rawId
    ? `https://www.facebook.com/${rawId.replace('_', '/posts/')}`
    : 'https://www.facebook.com';

  return { success: true, postId: rawId, postUrl };
};

/**
 * Hàm chính: đăng bài B2B lên Facebook
 * - postTarget = 'personal' → endpoint = /me
 * - postTarget = 'page' → endpoint = /{page-id}
 */
export const postToFacebook = async (
  config: FacebookConfig,
  message: string,
  imageBase64?: string | null
): Promise<FacebookPostResult> => {
  const { accessToken, targetId, postTarget } = config;

  if (!accessToken) {
    return { success: false, error: 'Chưa nhập Facebook Access Token.' };
  }

  const endpointId = postTarget === 'page' && targetId ? targetId : 'me';
  const endpoint = `${FB_BASE_URL}/${endpointId}`;

  try {
    if (imageBase64) {
      return await postWithPhoto(endpoint, accessToken, message, imageBase64);
    } else {
      return await postTextOnly(endpoint, accessToken, message);
    }
  } catch (e: any) {
    return { success: false, error: e?.message || 'Lỗi kết nối Facebook API.' };
  }
};

/**
 * Kiểm tra token hợp lệ bằng cách lấy thông tin /me
 */
export const verifyFacebookToken = async (accessToken: string): Promise<{ valid: boolean; name?: string; error?: string }> => {
  try {
    const res = await fetch(`${FB_BASE_URL}/me?fields=id,name&access_token=${accessToken}`);
    const data = await res.json();
    if (data.error) {
      return { valid: false, error: data.error.message };
    }
    return { valid: true, name: data.name };
  } catch (e: any) {
    return { valid: false, error: e?.message || 'Không thể kết nối Facebook.' };
  }
};
