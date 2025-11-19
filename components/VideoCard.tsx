import React, { useState } from 'react';
import { VideoData } from '../types';

interface VideoCardProps {
  video: VideoData;
}

export const VideoCard: React.FC<VideoCardProps> = ({ video }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleLinkClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // カードの開閉イベントを阻止してリンクを開く
  };

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(false);
  };

  // 詳細データの表示形式を判定してレンダリング
  const renderDetails = () => {
    const { material_details_json } = video;

    if (typeof material_details_json === 'string') {
      return <p className="text-sm text-gray-600 leading-relaxed">{material_details_json}</p>;
    }

    // オブジェクトの場合はリスト表示
    return (
      <ul className="space-y-2">
        {Object.entries(material_details_json).map(([ingredient, quantity], idx) => (
          <li key={idx} className="flex justify-between items-center border-b border-gray-100 pb-1 last:border-0">
            <span className="text-sm text-gray-700 font-medium">{ingredient}</span>
            <span className="text-sm text-gray-500">{quantity}</span>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div 
      onClick={() => setIsOpen(!isOpen)}
      className={`
        group relative flex flex-col bg-white rounded-2xl border transition-all duration-300 cursor-pointer overflow-hidden
        ${isOpen ? 'shadow-md border-orange-200 ring-2 ring-orange-100' : 'shadow-sm border-gray-100 hover:shadow-md hover:border-orange-100'}
      `}
    >
      {/* Header Stripe */}
      <div className={`h-1.5 w-full transition-colors duration-300 ${isOpen ? 'bg-orange-400' : 'bg-gray-200 group-hover:bg-orange-200'}`}></div>

      <div className="p-5">
        <div className="flex justify-between items-start gap-3">
          {/* Title & Channel */}
          <div className="flex-grow">
            <h3 className="font-bold text-gray-800 leading-snug mb-1.5 group-hover:text-orange-800 transition-colors">
              {video.title}
            </h3>
            <p className="text-xs text-gray-500 font-medium flex items-center gap-1">
              <span className="w-5 h-5 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center text-[9px] font-bold">
                Ch
              </span>
              {video.channel}
            </p>
          </div>

          {/* YouTube Link Button */}
          <a 
            href={video.video_url} 
            target="_blank" 
            rel="noopener noreferrer"
            onClick={handleLinkClick}
            className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-all duration-200 shadow-sm z-10"
            title="YouTubeで見る"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
            </svg>
          </a>
        </div>

        {/* Expandable Ingredients Section */}
        <div 
          className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr] mt-4 opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
          onClick={(e) => e.stopPropagation()} // 詳細エリアでのクリックイベントを止めて、誤って閉じるのを防ぐ
        >
          <div className="overflow-hidden cursor-auto">
            <div className="pt-2 border-t border-dashed border-gray-200">
              <h4 className="text-xs font-bold text-orange-600 uppercase tracking-wider mb-3">
                材料
              </h4>
              <div className="bg-orange-50/50 rounded-xl p-4 mb-2">
                {renderDetails()}
              </div>
              
              {/* Close Button */}
              <button
                onClick={handleClose}
                className="w-full flex items-center justify-center py-3 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all group/btn"
                title="閉じる"
              >
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 group-hover/btn:translate-y-[-2px] transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                 </svg>
              </button>
            </div>
          </div>
        </div>
        
        {/* Expand Hint Arrow (Only visible when closed) */}
        {!isOpen && (
           <div className="flex justify-center mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
             </svg>
           </div>
        )}
      </div>
    </div>
  );
};