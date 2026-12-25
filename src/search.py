# Dummy module: search

class RAGSearch:

    def __init__(self, embedding_pipeline, vectorstore):

        self.embedding_pipeline = embedding_pipeline
        self.vectorstore = vectorstore

    def retrieve(self, query, top_k=5):

        query_embedding = self.embedding_pipeline.embed_query(
            query
        )

        results = self.vectorstore.search(
            query_embedding,
            top_k=top_k
        )

        return results
