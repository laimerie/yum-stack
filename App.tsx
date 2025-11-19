import React, { useState, useEffect, useMemo } from 'react';
import { analyzeVideoDescription } from './services/geminiService';
import { VideoData, SyncStatus, SyncProgress } from './types';
import { VideoCard } from './components/VideoCard';
import { SyncStatusModal } from './components/SyncStatusModal';
import { expandSearchTerm } from './utils/cookingMaster';

// --- MOCK DATA FOR INITIAL LOAD (To simulate existing user data) ---
const MOCK_INITIAL_VIDEOS: VideoData[] = [
  {
    user_id: 'user_1',
    list_id: 'favs',
    video_id: 'v1',
    title: '【絶品】王道のカルボナーラ | プロが教える伝統レシピ',
    channel: 'パスタの鉄人',
    video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail_url: '', // Removed
    material_tags_array: ['パスタ', '卵', 'ベーコン', 'チーズ', '黒胡椒'],
    material_details_json: { 'スパゲッティ': '200g', '卵': '2個', 'パンチェッタ': '100g' },
    createdAt: Date.now(),
  },
  {
    user_id: 'user_1',
    list_id: 'favs',
    video_id: 'v2',
    title: '初心者でも失敗しない！基本のチキンカレー',
    channel: 'スパイシーキッチン',
    video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail_url: '', // Removed
    material_tags_array: ['鶏肉', '玉ねぎ', 'じゃがいも', '人参', 'カレールー'],
    material_details_json: { '鶏もも肉': '300g', '玉ねぎ': '2個', '人参': '1本' },
    createdAt: Date.now() - 10000,
  },
  {
    user_id: 'user_1',
    list_id: 'favs',
    video_id: 'v3',
    title: 'お店のようなふわふわパンケーキの作り方',
    channel: 'スイーツ部',
    video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail_url: '', // Removed
    material_tags_array: ['小麦粉', '卵', '牛乳', '砂糖', 'ベーキングパウダー'],
    material_details_json: { '小麦粉': '150g', '牛乳': '100ml' },
    createdAt: Date.now() - 20000,
  },
];

// --- MOCK DATA FOR IMPORT SIMULATION ---
const MOCK_IMPORT_PLAYLIST = [
  { 
    title: '朝食にぴったり！アボカドトースト3選', 
    desc: 'ヘルシーで簡単な朝ごはん。材料：アボカド、食パン、塩、胡椒、レモン、チリフレーク、卵', 
    id: 'new_1' 
  },
  { 
    title: '冬に食べたい濃厚ビーフシチュー', 
    desc: '体温まる一品。材料：牛すね肉、人参、じゃがいも、セロリ、玉ねぎ、ビーフコンソメ、赤ワイン', 
    id: 'new_2' 
  },
  { 
    title: '彩り野菜のサマーサラダ', 
    desc: 'フレッシュで甘い。いちご、ブルーベリー、ほうれん草、くるみ、フェタチーズ、バルサミコ酢', 
    id: 'new_3' 
  },
  { 
    title: 'ガーリックバターシュリンプ', 
    desc: '10分で作れるおつまみ。海老、にんにく、バター、パセリ、レモン汁、オリーブオイル', 
    id: 'new_4' 
  },
  { 
    title: '基本の味噌汁の作り方', 
    desc: '日本の味。出汁、味噌、豆腐、わかめ、長ネギ', 
    id: 'new_5' 
  },
];

const App: React.FC = () => {
  const [videos, setVideos] = useState<VideoData[]>(MOCK_INITIAL_VIDEOS);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTags, setActiveTags] = useState<string[]>([]);
  
  // Sync State
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(SyncStatus.IDLE);
  const [syncProgress, setSyncProgress] = useState<SyncProgress>({
    totalVideos: 0,
    processedVideos: 0,
    estimatedTimeMinutes: 0,
  });

  // Filter Logic
  const filteredVideos = useMemo(() => {
    if (activeTags.length === 0) return videos;
    return videos.filter(video => {
      // AND Search with Query Expansion
      // For each active tag (e.g., "豚ばら"), we expand it to ["豚ばら", "豚バラ", "豚肉"...]
      // Then we check if ANY of those expanded terms exist in the video's tag list.
      return activeTags.every(userTag => {
        const expandedCandidates = expandSearchTerm(userTag);
        return expandedCandidates.some(candidate => 
          video.material_tags_array.includes(candidate)
        );
      });
    });
  }, [videos, activeTags]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim() && !activeTags.includes(searchTerm.trim())) {
      setActiveTags([...activeTags, searchTerm.trim()]);
      setSearchTerm('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setActiveTags(activeTags.filter(tag => tag !== tagToRemove));
  };

  const openSyncModal = () => {
    setSyncStatus(SyncStatus.URL_INPUT);
  };

  // --- ASYNC IMPORT SIMULATION ---
  // Corresponds to Section 4 of the spec
  const startPlaylistSync = async (url: string) => {
    // In a real app, we would validate the URL here or send it to the backend.
    console.log("Starting sync for:", url);

    // 1. Initial Estimation
    const totalVideos = MOCK_IMPORT_PLAYLIST.length;
    const timePerVideoSeconds = 3;
    const totalTimeSeconds = totalVideos * timePerVideoSeconds;
    const estimatedMinutes = Math.ceil(totalTimeSeconds / 60);

    setSyncStatus(SyncStatus.ESTIMATING);
    
    // Simulate network request to Cloud Function `startSync`
    await new Promise(resolve => setTimeout(resolve, 1500));

    setSyncProgress({
      totalVideos,
      processedVideos: 0,
      estimatedTimeMinutes: estimatedMinutes,
      currentVideoTitle: "準備中..."
    });
    setSyncStatus(SyncStatus.PROCESSING);

    // 2. Process loop (Simulating Background Function)
    let processed = 0;
    
    for (const mockVideo of MOCK_IMPORT_PLAYLIST) {
      // Update UI to show what's happening
      setSyncProgress(prev => ({
        ...prev,
        processedVideos: processed,
        currentVideoTitle: `解析中: ${mockVideo.title}`
      }));

      // Simulate delay + API Call
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API latency

      // Call Gemini (Real call!)
      const analysis = await analyzeVideoDescription(mockVideo.title, mockVideo.desc);

      // Create new video object
      const newVideo: VideoData = {
        user_id: 'user_1',
        list_id: 'imported_list',
        video_id: mockVideo.id,
        title: mockVideo.title,
        channel: 'Imported Channel',
        video_url: 'https://youtube.com',
        thumbnail_url: '', // No thumbnail
        material_tags_array: analysis.tags,
        material_details_json: analysis.details,
        createdAt: Date.now(),
      };

      // Update Local State (Simulating Firestore write)
      setVideos(prev => [newVideo, ...prev]);
      processed++;
    }

    // 3. Complete
    setSyncProgress(prev => ({
      ...prev,
      processedVideos: totalVideos,
      currentVideoTitle: "完了しました！",
      estimatedTimeMinutes: 0
    }));
    setSyncStatus(SyncStatus.COMPLETED);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-gray-900">
      {/* --- HEADER --- */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-orange-100">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-orange-200 shadow-lg">
              Y
            </div>
            <span className="font-bold text-xl tracking-tight">YumStack</span>
          </div>
          <div className="flex items-center gap-3">
             {/* Icon Only Button */}
             <button 
              onClick={openSyncModal}
              aria-label="リストを追加"
              className="w-10 h-10 flex items-center justify-center bg-gray-900 text-white rounded-full hover:bg-gray-700 transition-colors shadow-sm"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-grow px-4 pt-6 pb-20 max-w-4xl mx-auto w-full">
        
        {/* Sticky Search Bar */}
        <div className="sticky top-20 z-20 mb-6">
          <form onSubmit={handleSearchSubmit} className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="材料を追加 (例: 玉ねぎ)..."
              className="w-full pl-11 pr-4 py-4 bg-white border-2 border-orange-100 rounded-2xl shadow-lg shadow-orange-100/50 focus:outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all text-lg placeholder:text-gray-400"
            />
            <div className="absolute inset-y-0 right-2 flex items-center">
              <kbd className="hidden sm:inline-block px-2 py-1 bg-gray-100 border border-gray-200 rounded-md text-xs text-gray-500 font-medium">Enter</kbd>
            </div>
          </form>

          {/* Active Tags */}
          {activeTags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3 animate-fade-in">
              {activeTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => removeTag(tag)}
                  className="flex items-center gap-1 pl-3 pr-2 py-1.5 bg-orange-600 text-white rounded-full text-sm font-bold shadow-md hover:bg-orange-700 transition-all hover:scale-105"
                >
                  {tag}
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 opacity-70" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              ))}
              <button 
                onClick={() => setActiveTags([])}
                className="px-3 py-1.5 text-sm text-gray-500 hover:text-orange-600 font-medium transition-colors"
              >
                すべてクリア
              </button>
            </div>
          )}
        </div>

        {/* Results Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {filteredVideos.length > 0 ? (
            filteredVideos.map(video => (
              <VideoCard key={video.video_id} video={video} />
            ))
          ) : (
            <div className="col-span-full text-center py-20">
              <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-4 text-orange-300">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">レシピが見つかりません</h3>
              <p className="text-gray-500">材料の条件を減らすか、右上のボタンから動画を追加してみてください。</p>
            </div>
          )}
        </div>
      </main>

      {/* Modal for Sync Progress */}
      <SyncStatusModal 
        status={syncStatus}
        progress={syncProgress}
        onStartSync={startPlaylistSync}
        onClose={() => setSyncStatus(SyncStatus.IDLE)}
      />
    </div>
  );
};

export default App;