import React, { useState, useEffect } from 'react';
import { ExternalLink, MapPin } from 'lucide-react';
import { ApiService } from '../services/ApiService';

interface UserProfileInfoProps {
  username: string;
}

const UserProfileInfo: React.FC<UserProfileInfoProps> = ({ username }) => {
  const [profileData, setProfileData] = useState<any>({});
  const [voteValueData, setVoteValueData] = useState<any>({});
  const [votePercentage, setVotePercentage] = useState(100);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchUserProfile();
  }, [username]);

  const fetchUserProfile = async () => {
    setIsLoading(true);
    try {
      const apiService = new ApiService(username);
      const [profile, voteValue] = await Promise.all([
        apiService.getProfileDetails(username),
        apiService.getVoteValueRange(username, votePercentage)
      ]);

      setProfileData(profile);
      setVoteValueData(voteValue);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateVoteValue = async (value: number) => {
    try {
      const apiService = new ApiService(username);
      const voteValue = await apiService.getVoteValueRange(username, value);
      setVoteValueData(voteValue);
      setVotePercentage(value);
    } catch (error) {
      console.error('Error updating vote value:', error);
    }
  };

  const handleProfileClick = () => {
    window.open(`https://peakd.com/@${username}`, '_blank');
  };

  const handleWebsiteClick = () => {
    const website = profileData?.profile?.website;
    if (website) {
      const url = website.startsWith('http') ? website : `https://${website}`;
      window.open(url, '_blank');
    }
  };

  const getProfileImageUrl = () => {
    const profileImage = profileData?.profile?.profile_image;
    if (profileImage) {
      return `https://images.hive.blog/1000x0/${profileImage}`;
    }
    return `https://images.hive.blog/u/${username}/avatar`;
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 h-fit">
        <div className="animate-pulse text-center">
          <div className="w-24 h-24 bg-gray-300 dark:bg-gray-600 rounded-full mx-auto mb-4"></div>
          <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded mb-2"></div>
          <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded"></div>
        </div>
      </div>
    );
  }

  const profile = profileData?.profile || {};
  const about = profile.about || '';
  const location = profile.location || 'Not Available';
  const website = profile.website || '';

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 h-fit border border-gray-200 dark:border-gray-700">
      <div className="text-center space-y-4">
        <div className="text-xl font-bold text-gray-900 dark:text-white tracking-wide">
          PROFILE
        </div>

        {/* Profile Image */}
        <div className="relative">
          <img
            src={getProfileImageUrl()}
            alt={`${username} avatar`}
            className="w-24 h-24 rounded-full mx-auto border-4 border-blue-500/20 shadow-lg"
            onError={(e) => {
              e.currentTarget.src = `https://images.hive.blog/u/${username}/avatar`;
            }}
          />
        </div>

        {/* Username */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {profile.name || username}
          </h2>
          <button
            onClick={handleProfileClick}
            className="text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 transition-colors flex items-center justify-center gap-1 mt-1"
          >
            @{username}
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>

        {/* About */}
        {about && (
          <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
            {about}
          </p>
        )}

        {/* Location */}
        {location !== 'Not Available' && (
          <div className="flex items-center justify-center gap-1 text-purple-600 dark:text-purple-400">
            <MapPin className="w-4 h-4" />
            <span className="text-sm">{location}</span>
          </div>
        )}

        {/* Website */}
        {website && website !== 'Not Available' && (
          <button
            onClick={handleWebsiteClick}
            className="text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 text-sm transition-colors flex items-center justify-center gap-1"
          >
            {website}
            <ExternalLink className="w-3 h-3" />
          </button>
        )}

        {/* Vote Value */}
        <div className="space-y-2">
          <div className="text-sm text-gray-600 dark:text-gray-300">
            Vote Value: <span className="font-semibold">
              {(voteValueData.voteValueHive || 0).toFixed(3)} HIVE
            </span> (${(voteValueData.voteValueUSD || 0).toFixed(2)}) ({votePercentage.toFixed(2)}%)
          </div>
          
          <div className="px-2">
            <input
              type="range"
              min="0"
              max="100"
              value={votePercentage}
              onChange={(e) => updateVoteValue(Number(e.target.value))}
              className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
              style={{
                background: `linear-gradient(to right, rgb(59 130 246) 0%, rgb(59 130 246) ${votePercentage}%, rgb(229 231 235) ${votePercentage}%, rgb(229 231 235) 100%)`
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfileInfo;