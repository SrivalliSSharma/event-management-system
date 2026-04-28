const STOP_WORDS = new Set(['a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'aren\'t', 'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by', 'can\'t', 'cannot', 'could', 'couldn\'t', 'did', 'didn\'t', 'do', 'does', 'doesn\'t', 'doing', 'don\'t', 'down', 'during', 'each', 'few', 'for', 'from', 'further', 'had', 'hadn\'t', 'has', 'hasn\'t', 'have', 'haven\'t', 'having', 'he', 'he\'d', 'he\'ll', 'he\'s', 'her', 'here', 'here\'s', 'hers', 'herself', 'him', 'himself', 'his', 'how', 'how\'s', 'i', 'i\'d', 'i\'ll', 'i\'m', 'i\'ve', 'if', 'in', 'into', 'is', 'isn\'t', 'it', 'it\'s', 'its', 'itself', 'let\'s', 'me', 'more', 'most', 'mustn\'t', 'my', 'myself', 'no', 'nor', 'not', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'ought', 'our', 'ours', 'ourselves', 'out', 'over', 'own', 'same', 'shan\'t', 'she', 'she\'d', 'she\'ll', 'she\'s', 'should', 'shouldn\'t', 'so', 'some', 'such', 'than', 'that', 'that\'s', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'there\'s', 'these', 'they', 'they\'d', 'they\'ll', 'they\'re', 'they\'ve', 'this', 'those', 'through', 'to', 'too', 'under', 'until', 'up', 'very', 'was', 'wasn\'t', 'we', 'we\'d', 'we\'ll', 'we\'re', 'we\'ve', 'were', 'weren\'t', 'what', 'what\'s', 'when', 'when\'s', 'where', 'where\'s', 'which', 'while', 'who', 'who\'s', 'whom', 'why', 'why\'s', 'with', 'won\'t', 'would', 'wouldn\'t', 'you', 'you\'d', 'you\'ll', 'you\'re', 'you\'ve', 'your', 'yours', 'yourself', 'yourselves', 'event', 'join', 'will', 'session']);

// Simple tokenizer that removes punctuation and stop words
const extractKeywords = (text) => {
    if (!text) return [];
    const words = text.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/);
    return words.filter(word => word.length > 2 && !STOP_WORDS.has(word));
};

/**
 * Builds an interest profile from an array of events (viewed or registered)
 */
const buildInterestProfile = (events = []) => {
    const keywordCounts = {};
    events.forEach(event => {
        if (!event) return; // Prevent null reference if event was deleted
        const text = `${event.name || ''} ${event.description || ''}`;
        const words = extractKeywords(text);
        words.forEach(word => {
            keywordCounts[word] = (keywordCounts[word] || 0) + 1;
        });
    });
    return keywordCounts;
};

/**
 * Recommends events based on an interest profile.
 * @param {Object} profile Keyword frequency map
 * @param {Array} candidateEvents Array of events to score
 * @param {Number} limit Number of recommendations to return
 */
const recommendEvents = (profile, candidateEvents, limit = 5) => {
    const scoredEvents = candidateEvents.map(event => {
        let score = 0;
        if (!event) return { event, score: 0 }; // Prevent null reference

        const text = `${event.name || ''} ${event.description || ''}`;
        const words = extractKeywords(text);
        
        // Add score for each matching keyword based on user's profile interest weight
        words.forEach(word => {
            if (profile[word]) {
                score += profile[word];
            }
        });

        // Optional: you could add a small boost for events with available seats, etc.
        // But matching user constraints: "Sort recommendations based on keyword match score"

        return { event, score };
    });

    // Filter out zero-score events (no matches at all) and sort by score descending
    const recommendations = scoredEvents
        .filter(item => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map(item => item.event);

    return recommendations;
};

module.exports = {
    extractKeywords,
    buildInterestProfile,
    recommendEvents
};
