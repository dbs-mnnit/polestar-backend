"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VectorService = void 0;
const knowledge_model_1 = require("./knowledge.model");
const logger_1 = require("../../core/logger");
class VectorService {
    /**
     * In a production environment, this would integrate with Pinecone, Weaviate, or MongoDB Atlas Vector Search.
     * It would convert user queries to embeddings and perform similarity search.
     */
    static async searchKnowledge(businessId, query, limit = 5) {
        try {
            logger_1.logger.info(`🔍 Performing vector search for query: "${query}" in business: ${businessId}`);
            // Mocking a vector search response using keyword matching for now
            // But structured so we can easily swap in a real Vector DB driver.
            const results = await knowledge_model_1.KnowledgeBase.find({
                businessId,
                isActive: true,
                $or: [
                    { title: { $regex: query, $options: 'i' } },
                    { content: { $regex: query, $options: 'i' } }
                ]
            }).limit(limit);
            return results.map(r => ({
                id: r._id,
                title: r.title,
                content: r.content,
                score: 1.0 // Mock relevance score
            }));
        }
        catch (error) {
            logger_1.logger.error(error, 'Vector search failed');
            return [];
        }
    }
    /**
     * Upsert embeddings to vector store
     */
    static async syncKnowledge(knowledgeId, content) {
        logger_1.logger.info(`📤 Syncing embeddings for knowledge item: ${knowledgeId}`);
        // Implementation for OpenAI/Gemini Embeddings + Vector Store write
        return true;
    }
}
exports.VectorService = VectorService;
