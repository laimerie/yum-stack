import React, { useState } from 'react';
import { SyncProgress, SyncStatus } from '../types';

interface SyncStatusModalProps {
  status: SyncStatus;
  progress: SyncProgress;
  onStartSync: (url: string) => void;
  onClose: () => void;
}

export const SyncStatusModal: React.FC<SyncStatusModalProps> = ({ status, progress, onStartSync, onClose }) => {
  const [url, setUrl] = useState('');

  if (status === SyncStatus.IDLE) return null;

  const isComplete = status === SyncStatus.COMPLETED;
  const isInput = status === SyncStatus.URL_INPUT;
  
  const percentage = progress.totalVideos > 0 
    ? Math.round((progress.processedVideos / progress.totalVideos) * 100) 
    : 0;

  const handleBackdropClick = (e: React.MouseEvent) => {
    // 背景クリックのみで閉じる
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) {
      onStartSync(url);
    }
  };

  // Header Color Logic
  let headerColorClass = 'bg-orange-500';
  let titleText = 'リストを同期中';
  let descText = 'Gemini AIが動画を解析しています...';

  if (isInput) {
    headerColorClass = 'bg-gray-900';
    titleText = 'YouTubeリストを追加';
    descText = 'お気に入りの料理再生リストURLを入力してください。';
  } else if (isComplete) {
    headerColorClass = 'bg-green-500';
    titleText = '取り込み完了！';
    descText = 'キッチンの準備が整いました。';
  }

  return (
    <div 
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in cursor-pointer"
    >
      <div 
        onClick={(e) => e.stopPropagation()} // 内部クリックで閉じないようにする
        className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden cursor-auto"
      >
        {/* Header */}
        <div className={`p-6 ${headerColorClass} text-white text-center transition-colors duration-500`}>
          <h2 className="text-2xl font-bold mb-1">
            {titleText}
          </h2>
          <p className="text-white/80 text-sm">
            {descText}
          </p>
        </div>

        {/* Body */}
        <div className="p-8">
          {isInput ? (
            <form onSubmit={handleSubmit}>
              <div className="mb-6">
                <label htmlFor="playlistUrl" className="block text-sm font-bold text-gray-700 mb-2">
                  再生リストのURL
                </label>
                <input
                  id="playlistUrl"
                  type="url"
                  placeholder="https://www.youtube.com/playlist?list=..."
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  autoFocus
                  required
                />
                <p className="text-xs text-gray-400 mt-2">
                  ※ 公開または限定公開のリストのみ対応しています
                </p>
              </div>
              <button
                type="submit"
                disabled={!url.trim()}
                className="w-full py-3 bg-orange-500 text-white rounded-xl font-bold hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
                インポート
              </button>
            </form>
          ) : status === SyncStatus.ESTIMATING ? (
             <div className="flex flex-col items-center py-8 animate-pulse">
                <div className="h-8 w-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-gray-500 font-medium">リスト情報を取得中...</p>
             </div>
          ) : (
            <>
               {/* Progress Bar */}
              <div className="mb-2 flex justify-between items-end">
                <span className="text-3xl font-bold text-gray-800">{percentage}%</span>
                <span className="text-sm text-gray-500 font-medium">
                  {progress.processedVideos} / {progress.totalVideos} 本
                </span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3 mb-6 overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ease-out ${isComplete ? 'bg-green-500' : 'bg-orange-500'}`}
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>

              {/* Status Details */}
              {!isComplete && (
                <div className="bg-orange-50 rounded-xl p-4 border border-orange-100">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="h-2 w-2 bg-orange-500 rounded-full animate-ping"></div>
                    <p className="text-xs uppercase tracking-wider text-orange-600 font-bold">バックグラウンド処理中</p>
                  </div>
                  <p className="text-sm text-gray-700 truncate font-medium">
                    {progress.currentVideoTitle || "準備中..."}
                  </p>
                  <p className="text-xs text-gray-500 mt-2">
                    残り時間の目安: <span className="font-bold">{progress.estimatedTimeMinutes} 分</span>
                  </p>
                </div>
              )}

              {isComplete && (
                <div className="text-center animate-fade-in">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4 text-green-600">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <p className="text-gray-600 text-sm">
                        {progress.totalVideos} 本の動画を処理しました。<br/>
                        <span className="text-xs text-gray-400 mt-2 block">
                            (画面外をクリックして閉じる)
                        </span>
                    </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};