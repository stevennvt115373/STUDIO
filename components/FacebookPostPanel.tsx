
import React, { useState, useEffect, useCallback } from 'react';
import { B2BContent, B2BPostTopic, FacebookConfig, FacebookPostResult, FacebookPostStatus } from '../types';
import { B2B_TOPICS, generateB2BContent, generateB2BImage } from '../services/contentService';
import { postToFacebook, verifyFacebookToken } from '../services/facebookService';

const LS_FB_TOKEN = 'lumiere_fb_token';
const LS_FB_TARGET = 'lumiere_fb_target';
const LS_FB_POST_TYPE = 'lumiere_fb_post_type';

const StatusBadge: React.FC<{ status: FacebookPostStatus }> = ({ status }) => {
  const map: Record<FacebookPostStatus, { label: string; color: string }> = {
    idle: { label: 'SẴN SÀNG', color: 'bg-gray-100 text-gray-600' },
    'generating-content': { label: 'ĐANG SOẠN NỘI DUNG...', color: 'bg-blue-100 text-blue-700' },
    'generating-image': { label: 'ĐANG TẠO ẢNH AI...', color: 'bg-purple-100 text-purple-700' },
    posting: { label: 'ĐANG ĐĂNG LÊN FACEBOOK...', color: 'bg-yellow-100 text-yellow-700' },
    success: { label: 'ĐĂNG THÀNH CÔNG', color: 'bg-green-100 text-green-700' },
    error: { label: 'CÓ LỖI XẢY RA', color: 'bg-red-100 text-red-700' },
  };
  const { label, color } = map[status];
  return (
    <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${color}`}>
      {label}
    </span>
  );
};

export const FacebookPostPanel: React.FC = () => {
  // Config state
  const [fbToken, setFbToken] = useState(() => localStorage.getItem(LS_FB_TOKEN) || '');
  const [targetId, setTargetId] = useState(() => localStorage.getItem(LS_FB_TARGET) || 'me');
  const [postTarget, setPostTarget] = useState<'personal' | 'page'>(
    () => (localStorage.getItem(LS_FB_POST_TYPE) as 'personal' | 'page') || 'personal'
  );
  const [tokenVerified, setTokenVerified] = useState<string | null>(null);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  // Content state
  const [selectedTopic, setSelectedTopic] = useState<B2BPostTopic>('ket-noi-nha-cung-cap');
  const [content, setContent] = useState<B2BContent | null>(null);
  const [editedCaption, setEditedCaption] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [withImage, setWithImage] = useState(true);

  // Process state
  const [status, setStatus] = useState<FacebookPostStatus>('idle');
  const [result, setResult] = useState<FacebookPostResult | null>(null);
  const [postHistory, setPostHistory] = useState<{ time: string; topic: string; url?: string }[]>([]);

  // Persist token settings
  useEffect(() => { localStorage.setItem(LS_FB_TOKEN, fbToken); }, [fbToken]);
  useEffect(() => { localStorage.setItem(LS_FB_TARGET, targetId); }, [targetId]);
  useEffect(() => { localStorage.setItem(LS_FB_POST_TYPE, postTarget); }, [postTarget]);

  const handleVerifyToken = async () => {
    if (!fbToken.trim()) return;
    setIsVerifying(true);
    setTokenError(null);
    setTokenVerified(null);
    const res = await verifyFacebookToken(fbToken.trim());
    setIsVerifying(false);
    if (res.valid) {
      setTokenVerified(res.name || 'Hợp lệ');
    } else {
      setTokenError(res.error || 'Token không hợp lệ');
    }
  };

  const handleGenerateContent = useCallback(async () => {
    setStatus('generating-content');
    setResult(null);
    setGeneratedImage(null);
    try {
      const newContent = await generateB2BContent(selectedTopic);
      setContent(newContent);
      setEditedCaption(newContent.caption + '\n\n' + newContent.hashtags.join(' '));
    } catch (e: any) {
      setStatus('error');
      setResult({ success: false, error: `Lỗi tạo nội dung: ${e.message}` });
      return;
    }
    setStatus('idle');
  }, [selectedTopic]);

  const handleGenerateImage = useCallback(async () => {
    if (!content) return;
    setStatus('generating-image');
    try {
      const img = await generateB2BImage(content.imagePrompt);
      setGeneratedImage(img);
    } catch (e: any) {
      console.error('Image gen error:', e);
    }
    setStatus('idle');
  }, [content]);

  const handleAutoRun = useCallback(async () => {
    setStatus('generating-content');
    setResult(null);
    setGeneratedImage(null);

    let newContent: B2BContent;
    try {
      newContent = await generateB2BContent(selectedTopic);
      setContent(newContent);
      const caption = newContent.caption + '\n\n' + newContent.hashtags.join(' ');
      setEditedCaption(caption);
    } catch (e: any) {
      setStatus('error');
      setResult({ success: false, error: `Lỗi tạo nội dung: ${e.message}` });
      return;
    }

    let img: string | null = null;
    if (withImage) {
      setStatus('generating-image');
      try {
        img = await generateB2BImage(newContent.imagePrompt);
        setGeneratedImage(img);
      } catch {
        // image optional — continue without
      }
    }

    setStatus('posting');
    const config: FacebookConfig = {
      accessToken: fbToken.trim(),
      targetId: postTarget === 'page' ? targetId : 'me',
      postTarget
    };
    const message = editedCaption || (newContent.caption + '\n\n' + newContent.hashtags.join(' '));
    const postResult = await postToFacebook(config, message, img);
    setResult(postResult);
    setStatus(postResult.success ? 'success' : 'error');

    if (postResult.success) {
      const topicLabel = B2B_TOPICS.find(t => t.value === selectedTopic)?.label || selectedTopic;
      setPostHistory(prev => [{
        time: new Date().toLocaleTimeString('vi-VN'),
        topic: topicLabel,
        url: postResult.postUrl
      }, ...prev.slice(0, 4)]);
    }
  }, [selectedTopic, withImage, fbToken, targetId, postTarget, editedCaption]);

  const handlePost = useCallback(async () => {
    if (!content || !editedCaption.trim()) return;
    setStatus('posting');
    setResult(null);

    const config: FacebookConfig = {
      accessToken: fbToken.trim(),
      targetId: postTarget === 'page' ? targetId : 'me',
      postTarget
    };
    const postResult = await postToFacebook(config, editedCaption, withImage ? generatedImage : null);
    setResult(postResult);
    setStatus(postResult.success ? 'success' : 'error');

    if (postResult.success) {
      const topicLabel = B2B_TOPICS.find(t => t.value === selectedTopic)?.label || selectedTopic;
      setPostHistory(prev => [{
        time: new Date().toLocaleTimeString('vi-VN'),
        topic: topicLabel,
        url: postResult.postUrl
      }, ...prev.slice(0, 4)]);
    }
  }, [content, editedCaption, fbToken, targetId, postTarget, withImage, generatedImage, selectedTopic]);

  const isRunning = ['generating-content', 'generating-image', 'posting'].includes(status);

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex items-center justify-between">
        <header className="flex items-center gap-4">
          <span className="w-8 h-[2px] bg-blue-600"></span>
          <div>
            <h2 className="text-[12px] font-black uppercase tracking-[0.3em] text-gray-900">
              Facebook Auto-Post
            </h2>
            <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-0.5">
              B2B May Mặc · Tự động viết & đăng bài
            </p>
          </div>
        </header>
        <StatusBadge status={status} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* LEFT: Config + Controls */}
        <div className="space-y-8">
          {/* Facebook Config */}
          <div className="border border-gray-100 rounded-2xl p-6 space-y-5">
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-700 flex items-center gap-2">
              <span className="w-4 h-[2px] bg-blue-600 inline-block"></span>
              Cấu hình Facebook
            </h3>

            {/* Token input */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
                Access Token
              </label>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={fbToken}
                  onChange={e => { setFbToken(e.target.value); setTokenVerified(null); setTokenError(null); }}
                  placeholder="EAAxxxxxxxxxxxxxxx..."
                  className="flex-1 text-xs border border-gray-200 rounded-lg px-3 py-2 font-mono focus:outline-none focus:border-blue-500 bg-gray-50"
                />
                <button
                  onClick={handleVerifyToken}
                  disabled={isVerifying || !fbToken.trim()}
                  className="text-[10px] font-black uppercase tracking-widest px-3 py-2 border border-gray-200 rounded-lg hover:border-blue-500 hover:text-blue-600 transition-colors disabled:opacity-40"
                >
                  {isVerifying ? '...' : 'Xác minh'}
                </button>
              </div>
              {tokenVerified && (
                <p className="text-[10px] text-green-600 font-bold">✓ Đã xác minh: {tokenVerified}</p>
              )}
              {tokenError && (
                <p className="text-[10px] text-red-500 font-bold">✕ {tokenError}</p>
              )}
              <p className="text-[9px] text-gray-400 leading-relaxed">
                Lấy token tại: <span className="font-bold text-gray-600">developers.facebook.com/tools/explorer</span>
                <br />Cần quyền: <span className="font-mono">pages_manage_posts</span> (Page) hoặc <span className="font-mono">publish_actions</span> (cá nhân)
              </p>
            </div>

            {/* Post target */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
                Đăng lên
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setPostTarget('personal')}
                  className={`flex-1 text-[10px] font-black uppercase tracking-widest py-2 rounded-lg border transition-colors ${
                    postTarget === 'personal'
                      ? 'bg-black text-white border-black'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
                  }`}
                >
                  Trang Cá Nhân
                </button>
                <button
                  onClick={() => setPostTarget('page')}
                  className={`flex-1 text-[10px] font-black uppercase tracking-widest py-2 rounded-lg border transition-colors ${
                    postTarget === 'page'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
                  }`}
                >
                  Fanpage / Page
                </button>
              </div>
              {postTarget === 'page' && (
                <input
                  type="text"
                  value={targetId}
                  onChange={e => setTargetId(e.target.value)}
                  placeholder="Nhập Page ID hoặc username (vd: 123456789)"
                  className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 font-mono focus:outline-none focus:border-blue-500 bg-gray-50"
                />
              )}
            </div>
          </div>

          {/* Topic + Options */}
          <div className="border border-gray-100 rounded-2xl p-6 space-y-5">
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-700 flex items-center gap-2">
              <span className="w-4 h-[2px] bg-black inline-block"></span>
              Chủ Đề Bài Đăng
            </h3>

            <div className="grid grid-cols-2 gap-2">
              {B2B_TOPICS.map(t => (
                <button
                  key={t.value}
                  onClick={() => setSelectedTopic(t.value)}
                  className={`text-[10px] font-bold uppercase tracking-tight py-2.5 px-3 rounded-xl border text-left transition-all leading-tight ${
                    selectedTopic === t.value
                      ? 'bg-black text-white border-black'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                onClick={() => setWithImage(!withImage)}
                className={`w-10 h-5 rounded-full transition-colors relative ${withImage ? 'bg-blue-600' : 'bg-gray-200'}`}
              >
                <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${withImage ? 'translate-x-5' : 'translate-x-0.5'}`} />
              </button>
              <span className="text-[11px] font-bold text-gray-700">
                {withImage ? 'Có ảnh AI minh hoạ' : 'Chỉ đăng văn bản'}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            {/* AUTO RUN - main CTA */}
            <button
              onClick={handleAutoRun}
              disabled={isRunning || !fbToken.trim()}
              className="w-full py-4 bg-blue-600 text-white font-black uppercase tracking-[0.2em] text-xs rounded-xl hover:bg-blue-700 transition-all shadow-lg active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isRunning ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Đang chạy...
                </span>
              ) : (
                'Tự Động: Soạn Bài + Tạo Ảnh + Đăng Facebook'
              )}
            </button>

            {/* Step-by-step buttons */}
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={handleGenerateContent}
                disabled={isRunning}
                className="text-[10px] font-black uppercase tracking-tight py-3 border border-gray-300 rounded-xl hover:border-black transition-colors disabled:opacity-40"
              >
                1. Soạn Nội Dung
              </button>
              <button
                onClick={handleGenerateImage}
                disabled={isRunning || !content}
                className="text-[10px] font-black uppercase tracking-tight py-3 border border-gray-300 rounded-xl hover:border-black transition-colors disabled:opacity-40"
              >
                2. Tạo Ảnh AI
              </button>
              <button
                onClick={handlePost}
                disabled={isRunning || !content || !fbToken.trim()}
                className="text-[10px] font-black uppercase tracking-tight py-3 border border-blue-400 text-blue-700 rounded-xl hover:bg-blue-50 transition-colors disabled:opacity-40"
              >
                3. Đăng FB
              </button>
            </div>

            {!fbToken.trim() && (
              <p className="text-center text-[10px] text-red-500 font-bold uppercase tracking-widest">
                Nhập Access Token trước khi đăng
              </p>
            )}
          </div>

          {/* Result */}
          {result && (
            <div className={`rounded-xl p-4 border ${result.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
              {result.success ? (
                <div className="space-y-1">
                  <p className="text-[11px] font-black text-green-700 uppercase tracking-widest">Đăng thành công!</p>
                  {result.postUrl && (
                    <a
                      href={result.postUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] text-blue-600 hover:underline font-mono break-all"
                    >
                      {result.postUrl}
                    </a>
                  )}
                  {result.postId && (
                    <p className="text-[9px] text-green-600 font-mono">Post ID: {result.postId}</p>
                  )}
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-[11px] font-black text-red-700 uppercase tracking-widest">Đăng thất bại</p>
                  <p className="text-[10px] text-red-600 font-mono">{result.error}</p>
                  <p className="text-[9px] text-red-400">
                    Kiểm tra: token có đúng không, có quyền đăng bài không, Page ID có đúng không.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Post History */}
          {postHistory.length > 0 && (
            <div className="border border-gray-100 rounded-xl p-4 space-y-2">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-500">Lịch sử đăng bài</h4>
              {postHistory.map((h, i) => (
                <div key={i} className="flex items-center justify-between text-[10px]">
                  <span className="text-gray-500 font-mono">{h.time}</span>
                  <span className="text-gray-700 font-bold">{h.topic}</span>
                  {h.url && (
                    <a href={h.url} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                      Xem bài
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT: Preview */}
        <div className="space-y-6">
          {/* Image Preview */}
          <div className="border border-gray-100 rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-700">
                Ảnh Minh Hoạ
              </h3>
              {generatedImage && (
                <a
                  href={generatedImage}
                  download="b2b-fashion-post.png"
                  className="text-[10px] font-bold text-blue-600 hover:underline uppercase tracking-widest"
                >
                  Tải về
                </a>
              )}
            </div>
            <div className="aspect-[4/3] bg-gray-50 flex items-center justify-center">
              {generatedImage ? (
                <img src={generatedImage} alt="B2B post" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center space-y-2 p-8">
                  <svg className="w-12 h-12 mx-auto text-gray-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">
                    {status === 'generating-image' ? 'Đang tạo ảnh AI...' : 'Ảnh sẽ hiện ở đây'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Caption Editor */}
          <div className="border border-gray-100 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-700">
                Nội Dung Bài Đăng
              </h3>
              {editedCaption && (
                <span className="text-[9px] text-gray-400 font-mono">
                  {editedCaption.length} ký tự
                </span>
              )}
            </div>

            <textarea
              value={editedCaption}
              onChange={e => setEditedCaption(e.target.value)}
              placeholder={
                content
                  ? 'Chỉnh sửa nội dung tại đây trước khi đăng...'
                  : 'Nhấn "Soạn Nội Dung" hoặc "Tự Động Chạy" để tạo bài đăng B2B...'
              }
              rows={14}
              className="w-full text-xs border border-gray-200 rounded-xl px-4 py-3 resize-none focus:outline-none focus:border-gray-400 leading-relaxed bg-gray-50 font-sans"
            />

            {content && (
              <div className="flex flex-wrap gap-1.5">
                {content.hashtags.map(tag => (
                  <span
                    key={tag}
                    className="text-[9px] bg-blue-50 text-blue-600 px-2 py-1 rounded-full font-bold"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Facebook Post Preview mockup */}
          {(editedCaption || generatedImage) && (
            <div className="border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="bg-white p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                    <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
                    </svg>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-gray-900">Trang Cá Nhân / Fanpage</p>
                    <p className="text-[9px] text-gray-400">Vừa xong · Công khai</p>
                  </div>
                </div>
                {editedCaption && (
                  <p className="text-[11px] text-gray-800 leading-relaxed whitespace-pre-wrap mb-3">
                    {editedCaption.length > 200 ? editedCaption.slice(0, 200) + '...' : editedCaption}
                  </p>
                )}
                {generatedImage && (
                  <img src={generatedImage} alt="preview" className="w-full rounded-lg" />
                )}
                <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-100">
                  <span className="text-[10px] text-gray-400 font-medium">👍 Thích</span>
                  <span className="text-[10px] text-gray-400 font-medium">💬 Bình luận</span>
                  <span className="text-[10px] text-gray-400 font-medium">↗ Chia sẻ</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Guide */}
      <div className="bg-gray-50 rounded-2xl p-6 space-y-3">
        <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500">Hướng dẫn lấy Access Token</h4>
        <ol className="space-y-2 text-[11px] text-gray-600 leading-relaxed list-decimal list-inside">
          <li>Truy cập <strong>developers.facebook.com/tools/explorer</strong> trên trình duyệt đã đăng nhập Facebook</li>
          <li>Chọn App hoặc tạo App mới (My App → Create App → Consumer)</li>
          <li>Thêm quyền: <code className="bg-gray-200 px-1 rounded">pages_manage_posts</code> (cho Fanpage) hoặc <code className="bg-gray-200 px-1 rounded">publish_actions</code> (cá nhân)</li>
          <li>Nhấn <strong>Generate Access Token</strong>, copy token và dán vào ô trên</li>
          <li>Nếu đăng lên Fanpage, cần lấy <strong>Page Access Token</strong> (trong "Get Page Access Token")</li>
        </ol>
      </div>
    </div>
  );
};
