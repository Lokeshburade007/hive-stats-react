import React from 'react';

interface SocialListWidgetProps {
  title: string;
  count: number;
  users: any[];
  isFollowing?: boolean;
}

const SocialListWidget: React.FC<SocialListWidgetProps> = ({ 
  title, 
  count, 
  users, 
  isFollowing = false 
}) => {
  if (!users || users.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          No {title.toLowerCase()} found
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
          {title}
        </h3>
        <span className="bg-blue-500/10 text-blue-500 px-3 py-1 rounded-full text-sm font-semibold">
          {count}
        </span>
      </div>

      {/* Users List */}
      <div className="overflow-x-auto">
        <div className="flex gap-4 pb-2" style={{ minWidth: 'max-content' }}>
          {users.map((user, index) => {
            const username = isFollowing 
              ? user.following?.toString() || 'Unknown'
              : user.follower?.toString() || 'Unknown';

            return (
              <div key={index} className="flex-shrink-0 text-center">
                <div className="w-16 h-16 mx-auto mb-2">
                  <img
                    src={`https://images.hive.blog/u/${username}/avatar?id=test`}
                    alt={`${username} avatar`}
                    className="w-full h-full rounded-full border-2 border-gray-200 dark:border-gray-600 object-cover"
                    onError={(e) => {
                      e.currentTarget.src = 'https://via.placeholder.com/64/cccccc/969696?text=?';
                    }}
                  />
                </div>
                <p className="text-xs text-gray-700 dark:text-gray-300 max-w-16 truncate">
                  @{username}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SocialListWidget;