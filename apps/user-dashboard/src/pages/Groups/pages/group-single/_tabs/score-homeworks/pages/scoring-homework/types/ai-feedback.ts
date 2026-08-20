export interface IAIFeedback {
	// AI-suggested score, already clamped server-side to the homework's max.
	// The teacher reviews/edits before saving.
	score?: number;
	feedback: string;
	usage: {
		promptTokens: number;
		completionTokens: number;
		obj: {
			messages: {
				role: string;
				content: {
					type: string;
					content: string;
				}[];
			}[];
			prompt: string;
		};
	};
}
