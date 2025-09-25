interface VoteValue {
  voteValueHive: number;
  voteValueUSD: number;
}

interface VotingPower {
  upvotepower: string;
  downvote: string;
}

interface SocialData {
  followers?: any[];
  followings?: any[];
  count: number;
}

interface WitnessData {
  witness_votes: string[];
  witnesses_voted_for: number;
}

interface PendingRewards {
  posts: any[];
  comments: any[];
  curation?: any[];
  total: number;
}

declare global {
  interface Window {
    parsePostingJsonMetadata: (username: string) => Promise<string>;
    getResourceCreditsPercentage: (username: string) => Promise<string>;
    getVoteValue: (username: string, votePercentage: number) => Promise<string>;
    getHistory: (username: string, days: number) => Promise<string>;
    getWalletDataDetail: (username: string) => Promise<string>;
    convertVestingSharesToHiveData: (vestingShares: string) => Promise<string>;
    convertHivetoUSDData: (hiveAmount: string) => Promise<string>;
    getVotingPowerData: (username: string) => Promise<string>;
    getFollowingsData: (username: string) => Promise<string>;
    getFollowersData: (username: string) => Promise<string>;
    getWitnessVotesData: (username: string) => Promise<string>;
    getPendingAuthorRewardData: (username: string) => Promise<string>;
    getPendingCurationRewardData: (username: string) => Promise<string>;
  }
}

export class ApiService {
  constructor(private username: string) {}

  async getProfileDetails(username: string): Promise<any> {
    try {
      const contentData = await window.parsePostingJsonMetadata(username);
      
      if (!contentData || contentData.toString().trim() === '') {
        return {};
      }

      const result = JSON.parse(contentData);

      if (Object.keys(result).length === 0 || 
          (Object.keys(result).length === 1 && 
           (result.error || result.message))) {
        return {};
      }

      return result;
    } catch (e) {
      console.error("Error in getProfileDetails:", e);
      return {};
    }
  }

  async getResourceCredits(): Promise<number> {
    try {
      const contentData = await window.getResourceCreditsPercentage(this.username);
      
      if (contentData === 'error') {
        console.error("Error fetching resource credits.");
        return 0;
      }

      return JSON.parse(contentData);
    } catch (e) {
      console.error("Error in getResourceCredits:", e);
      return 0;
    }
  }

  async getVoteValueRange(username: string, votePercentage: number): Promise<VoteValue> {
    try {
      const contentData = await window.getVoteValue(username, votePercentage);
      
      if (contentData === 'error') {
        console.error("Error fetching vote value data.");
        return { voteValueHive: 0, voteValueUSD: 0 };
      }

      return JSON.parse(contentData);
    } catch (e) {
      console.error("Error in getVoteValue:", e);
      return { voteValueHive: 0, voteValueUSD: 0 };
    }
  }

  async getHistoryByDays(days: number): Promise<any> {
    try {
      const contentData = await window.getHistory(this.username, days);
      
      if (contentData === 'error') {
        return {};
      }

      return JSON.parse(contentData);
    } catch (e) {
      console.error("Error in getHistoryByDays:", e);
      return {};
    }
  }

  async getWalletData(): Promise<any> {
    try {
      const contentData = await window.getWalletDataDetail(this.username);
      
      if (!contentData) {
        return {};
      }

      const result = JSON.parse(contentData);

      if (result.error) {
        return {};
      }

      return result;
    } catch (e) {
      console.error("Error in getWalletData:", e);
      return {};
    }
  }

  async convertVestingSharesToHive(vestingShares: string): Promise<string> {
    try {
      const result = await window.convertVestingSharesToHiveData(vestingShares);
      return result?.toString() || '0';
    } catch (e) {
      console.error("Error in convertVestingSharesToHive:", e);
      return '0';
    }
  }

  async convertHivetoUSD(hiveAmount: string): Promise<string> {
    try {
      const result = await window.convertHivetoUSDData(hiveAmount);
      return result?.toString() || '0';
    } catch (e) {
      console.error("Error in convertHivetoUSD:", e);
      return '0';
    }
  }

  async getVotingPower(): Promise<VotingPower> {
    try {
      const contentData = await window.getVotingPowerData(this.username);
      
      if (!contentData) {
        return { upvotepower: '0', downvote: '0' };
      }

      const result = JSON.parse(contentData);

      if (result.error) {
        return { upvotepower: '0', downvote: '0' };
      }

      return result;
    } catch (e) {
      console.error("Error in getVotingPower:", e);
      return { upvotepower: '0', downvote: '0' };
    }
  }

  async getFollowings(username: string): Promise<SocialData> {
    try {
      const contentData = await window.getFollowingsData(username);
      return JSON.parse(contentData);
    } catch (e) {
      console.error("Error in getFollowings:", e);
      return { count: 0 };
    }
  }

  async getFollowers(username: string): Promise<SocialData> {
    try {
      const contentData = await window.getFollowersData(username);
      return JSON.parse(contentData);
    } catch (e) {
      console.error("Error in getFollowers:", e);
      return { count: 0 };
    }
  }

  async getWitnessVotes(username: string): Promise<WitnessData> {
    try {
      const contentData = await window.getWitnessVotesData(username);
      return JSON.parse(contentData);
    } catch (e) {
      console.error("Error in getWitnessVotes:", e);
      return { witness_votes: [], witnesses_voted_for: 0 };
    }
  }

  async getPendingAuthorReward(username: string): Promise<PendingRewards> {
    try {
      const contentData = await window.getPendingAuthorRewardData(username);
      return JSON.parse(contentData);
    } catch (e) {
      console.error("Error in getPendingAuthorReward:", e);
      return { posts: [], comments: [], total: 0 };
    }
  }

  async getPendingCurationReward(username: string): Promise<PendingRewards> {
    try {
      const contentData = await window.getPendingCurationRewardData(username);
      return JSON.parse(contentData);
    } catch (e) {
      console.error("Error in getPendingCurationReward:", e);
      return { posts: [], comments: [], curation: [], total: 0 };
    }
  }
}