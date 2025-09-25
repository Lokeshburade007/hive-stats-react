import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ApiService } from '../services/ApiService';
import UserProfileInfo from '../components/UserProfileInfo';
import VotingPowerWidget from '../components/VotingPowerWidget';
import WalletWidget from '../components/WalletWidget';
import AccountGrowth from '../components/AccountGrowth';
import PendingAuthorRewardsWidget from '../components/PendingAuthorRewardsWidget';
import PendingCurationRewardsWidget from '../components/PendingCurationRewardsWidget';
import SocialListWidget from '../components/SocialListWidget';
import BadgesWidget from '../components/BadgesWidget';
import WitnessListWidget from '../components/WitnessListWidget';
import ThemeToggle from '../components/ThemeToggle';

const LandingPage: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [socialData, setSocialData] = useState({
    badges: { badges: [] as string[], count: 0 },
    followers: { followers: [] as any[], count: 0 },
    followings: { followings: [] as any[], count: 0 },
    witnesses: { witness_votes: [] as string[], witnesses_voted_for: 0 }
  });

  useEffect(() => {
    if (username) {
      loadSocialData();
    }
  }, [username]);

  const loadSocialData = async () => {
    if (!username) return;
    
    setIsLoading(true);
    const apiService = new ApiService(username);

    try {
      const [followers, followings, witnesses] = await Promise.all([
        apiService.getFollowers(username),
        apiService.getFollowings(username),
        apiService.getWitnessVotes(username)
      ]);

      // Extract badge usernames from followers
      const badgeUsernames: string[] = [];
      if (followers.followers) {
        badgeUsernames.push(
          ...followers.followers
            .map((follower: any) => follower.follower as string)
            .filter((name: string) => name.startsWith('badge-'))
        );
      }

      setSocialData({
        badges: {
          badges: badgeUsernames,
          count: badgeUsernames.length
        },
        followers: {
          followers: followers.followers || [],
          count: followers.count || 0
        },
        followings: {
          followings: followings.followings || [],
          count: followings.count || 0
        },
        witnesses: {
          witness_votes: witnesses.witness_votes || [],
          witnesses_voted_for: witnesses.witnesses_voted_for || 0
        }
      });
    } catch (error) {
      console.error('Error loading social data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!username) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-red-500">Invalid username parameter</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={() => navigate('/')}
                className="mr-4 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              </button>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                Hive Stats Dashboard
              </h1>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Profile Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
            <UserProfileInfo username={username} />
            <VotingPowerWidget username={username} />
            <WalletWidget username={username} />
          </div>

          {/* Analytics Section */}
          <AccountGrowth username={username} />

          {/* Rewards Section */}
          <div className="space-y-8">
            <PendingAuthorRewardsWidget username={username} />
            <PendingCurationRewardsWidget username={username} />
          </div>

          {/* Social Section */}
          {!isLoading && (
            <div className="space-y-8">
              {socialData.badges.badges.length > 0 && (
                <BadgesWidget
                  title="List of Badges"
                  username={username}
                  badges={socialData.badges.badges}
                />
              )}
              
              {socialData.followings.followings.length > 0 && (
                <SocialListWidget
                  title="List of Following"
                  count={socialData.followings.count}
                  users={socialData.followings.followings}
                  isFollowing={true}
                />
              )}

              {socialData.followers.followers.length > 0 && (
                <SocialListWidget
                  title="List of Followers"
                  count={socialData.followers.count}
                  users={socialData.followers.followers}
                  isFollowing={false}
                />
              )}

              {socialData.witnesses.witness_votes.length > 0 && (
                <WitnessListWidget
                  title="Witness Votes"
                  witnessCount={socialData.witnesses.witnesses_voted_for}
                  witnesses={socialData.witnesses.witness_votes}
                />
              )}
            </div>
          )}

          {isLoading && (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default LandingPage;