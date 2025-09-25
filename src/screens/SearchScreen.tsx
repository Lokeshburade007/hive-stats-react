import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FlipVertical as Analytics, Search, Wallet, Vote } from 'lucide-react';
import { ApiService } from '../services/ApiService';
import { useTheme } from '../contexts/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';

const SearchScreen: React.FC = () => {
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { theme } = useTheme();

  const validateAndProceed = async () => {
    const trimmedUsername = username.trim().toLowerCase();
    
    if (!trimmedUsername) {
      setError('Username is required');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const apiService = new ApiService(trimmedUsername);
      const profileData = await apiService.getProfileDetails(trimmedUsername);

      if (Object.keys(profileData).length === 0) {
        setError('User not found');
        setIsLoading(false);
        return;
      }

      navigate(`/dashboard/${trimmedUsername}`);
    } catch (e) {
      setError('Error validating username. Please try again.');
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    validateAndProceed();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/50 via-white to-purple-50/50 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900/20">
      <div className="absolute top-6 right-6">
        <ThemeToggle />
      </div>
      
      <div className="container mx-auto px-6 py-20 flex items-center justify-center min-h-screen">
        <div className="w-full max-w-md space-y-8">
          {/* Logo and Branding */}
          <div className="text-center">
            <div className="mx-auto w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl mb-6">
              <Analytics className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2 tracking-tight">
              HIVE STATS
            </h1>
            <p className="text-gray-600 dark:text-gray-300 text-lg">
              Analytics Dashboard
            </p>
          </div>

          {/* Search Form */}
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-gray-200/50 dark:border-gray-700/50">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Find User Profile
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Enter a username to view detailed Hive statistics and analytics
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Search className="w-5 h-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Enter username"
                    className="w-full pl-12 pr-4 py-4 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    disabled={isLoading}
                  />
                  {username && (
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                      <img
                        src={`https://images.hive.blog/u/${username}/avatar?id=test`}
                        alt="Avatar"
                        className="w-8 h-8 rounded-full border-2 border-gray-200 dark:border-gray-600"
                        onError={(e) => {
                          e.currentTarget.src = 'https://via.placeholder.com/32/cccccc/969696?text=?';
                        }}
                      />
                    </div>
                  )}
                </div>
                {error && (
                  <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                    {error}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading || !username.trim()}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 transform hover:scale-[1.02] disabled:scale-100 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Searching...
                  </div>
                ) : (
                  'Search Profile'
                )}
              </button>
            </form>
          </div>

          {/* Features */}
          <div className="grid grid-cols-3 gap-4 mt-8">
            <FeatureCard
              icon={<Analytics className="w-6 h-6" />}
              title="Analytics"
              description="Growth metrics"
            />
            <FeatureCard
              icon={<Wallet className="w-6 h-6" />}
              title="Wallet"
              description="Account balance"
            />
            <FeatureCard
              icon={<Vote className="w-6 h-6" />}
              title="Voting"
              description="Power & impact"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ icon, title, description }) => {
  return (
    <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl p-4 text-center border border-gray-200/50 dark:border-gray-700/50 hover:bg-white/90 dark:hover:bg-gray-800/90 transition-all duration-200">
      <div className="text-blue-500 dark:text-blue-400 mb-2 flex justify-center">
        {icon}
      </div>
      <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-1">
        {title}
      </h3>
      <p className="text-xs text-gray-600 dark:text-gray-400">
        {description}
      </p>
    </div>
  );
};

export default SearchScreen;