"""
Unit tests for Financial News Wire, Sentiment Analysis & AI Summary Generator
"""

import pytest
from src.services.news_feed import get_news_service


def test_sentiment_analysis():
    svc = get_news_service()
    
    # Bullish text
    bull = svc.analyze_sentiment("NVIDIA surges on record revenue growth, massive buyback, and profit beat")
    assert bull["sentiment"] == "BULLISH"
    assert bull["sentimentScore"] > 0
    
    # Bearish text
    bear = svc.analyze_sentiment("Company warns of debt crisis, sudden plunge in profit, and severe layoffs")
    assert bear["sentiment"] == "BEARISH"
    assert bear["sentimentScore"] < 0
    
    # Neutral text
    neutral = svc.analyze_sentiment("Federal Reserve holds meeting to review quarterly regulatory guidelines")
    assert neutral["sentiment"] == "NEUTRAL"


def test_article_summary_generation():
    svc = get_news_service()
    headline = "JPMorgan reports strong profit beat and increases dividend"
    summary = svc.generate_article_summary(headline=headline, symbol="JPM")
    
    assert "takeaways" in summary
    assert len(summary["takeaways"]) == 3
    assert "Executive Takeaway" in summary["takeaways"][0]
    assert "Market & Price Impact" in summary["takeaways"][1]
    assert "Catalyst & Outlook" in summary["takeaways"][2]
    assert "JPM" in summary["tickers"]


@pytest.mark.asyncio
async def test_get_market_news_payload():
    svc = get_news_service()
    news = await svc.get_market_news("general")
    
    assert isinstance(news, list)
    assert len(news) > 0
    
    first = news[0]
    assert "headline" in first
    assert "sentiment" in first
    assert first["sentiment"] in ["BULLISH", "BEARISH", "NEUTRAL"]
    assert "aiSummary" in first
    assert len(first["aiSummary"]["takeaways"]) == 3
