export type PollStatus = 'active' | 'pending' | 'closed';

export type PollType = 'single' | 'multiple';

export type PollVisibility = 'named' | 'anonymous';

export type PollResultsVisibility = 'after_closing' | 'live';

export interface PollOptionItem {
  id: string;
  label: string;
  votes: number;
  percentage: number;
  barColor: string;
}

export interface PollItemData {
  id: string;
  question: string;
  description?: string;
  audience: string;
  participantsCount: number;
  totalVotes: number;
  closesLabel: string;
  status: PollStatus;
  rawStatus?: string;
  options: PollOptionItem[];
  pollType?: PollType;
  visibility?: PollVisibility;
  resultsVisibility?: PollResultsVisibility;
}
