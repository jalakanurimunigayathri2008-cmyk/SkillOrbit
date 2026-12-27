import json
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
from sarvamai.types.create_chat_completion_response import CreateChatCompletionResponse

from app.config import settings
from app.main import app
from app.schemas.skill_gap import SkillGapAnalysis


def make_completion(content: str) -> CreateChatCompletionResponse:
    return CreateChatCompletionResponse.model_validate(
        {
            "id": "test-completion",
            "choices": [
                {
                    "finish_reason": "stop",
                    "index": 0,
                    "message": {"content": content, "role": "assistant"},
                }
            ],
            "created": 0,
            "model": "sarvam-105b",
            "object": "chat.completion",
        }
    )


class SkillGapEndpointTests(unittest.TestCase):
    def setUp(self) -> None:
        self.client = TestClient(app)
        self.payload = {
            "target_role": "AI/ML Engineer",
            "current_skills": ["Python", "SQL"],
            "experience_level": "beginner",
        }

    def test_returns_setup_error_when_sarvam_key_is_missing(self) -> None:
        with patch.object(settings, "sarvam_api_key", None):
            response = self.client.post("/api/v1/skill-gap/analyze", json=self.payload)

        self.assertEqual(response.status_code, 503)
        self.assertIn("SARVAM_API_KEY", response.json()["detail"])

    def test_validates_profile_before_calling_provider(self) -> None:
        response = self.client.post(
            "/api/v1/skill-gap/analyze",
            json={**self.payload, "experience_level": "expert"},
        )

        self.assertEqual(response.status_code, 422)

    def test_formats_successful_provider_response(self) -> None:
        provider_analysis = {
            "summary": "Build practical ML deployment experience next.",
            "industry_expectations": [
                {"name": "Python", "importance": "critical", "reason": "Used across ML workflows."}
            ],
            "missing_skills": [
                {"name": "Model deployment", "priority": "high", "reason": "Production systems need serving."}
            ],
            "priority_areas": [
                {"title": "Deployment basics", "rationale": "Connect models to usable applications."}
            ],
            "learning_suggestions": [
                {
                    "title": "Deploy a small model",
                    "description": "Package and serve a trained model.",
                    "project": "Build a documented prediction API.",
                }
            ],
        }
        completion = make_completion(json.dumps(provider_analysis))

        with (
            patch.object(settings, "sarvam_api_key", "test-key"),
            patch.object(settings, "sarvam_model", "sarvam-105b"),
            patch("app.services.skill_gap.SarvamAI") as client_factory,
        ):
            client_factory.return_value.chat.completions.return_value = completion
            response = self.client.post("/api/v1/skill-gap/analyze", json=self.payload)

        self.assertEqual(response.status_code, 200, response.text)
        self.assertEqual(response.json()["provider"], "Sarvam AI")
        self.assertEqual(response.json()["analysis"]["missing_skills"][0]["name"], "Model deployment")
        client_factory.return_value.chat.completions.assert_called_once()
        request_args = client_factory.return_value.chat.completions.call_args.kwargs
        self.assertEqual(request_args["model"], "sarvam-105b")
        self.assertEqual(
            request_args["response_format"],
            {
                "type": "json_schema",
                "json_schema": {
                    "name": "skill_gap_analysis",
                    "schema": SkillGapAnalysis.model_json_schema(),
                    "strict": True,
                },
            },
        )

    def test_rejects_profile_echo_without_logging_credentials(self) -> None:
        completion = make_completion(json.dumps(self.payload))
        secret = "test-only-sarvam-key"

        with (
            patch.object(settings, "sarvam_api_key", secret),
            patch("app.services.skill_gap.SarvamAI") as client_factory,
            self.assertLogs("app.services.skill_gap", level="WARNING") as captured,
        ):
            client_factory.return_value.chat.completions.return_value = completion
            response = self.client.post("/api/v1/skill-gap/analyze", json=self.payload)

        self.assertEqual(response.status_code, 502)
        self.assertIn("schema validation failed", "\n".join(captured.output))
        self.assertNotIn(secret, "\n".join(captured.output))

    def test_parses_formatted_json_and_normalizes_equivalent_fields(self) -> None:
        provider_analysis = {
            "summary": "Build practical ML deployment experience next.",
            "industry_expectations": [
                {
                    "name": "Python",
                    "priority": "critical",
                    "rationale": "It supports common machine-learning workflows.",
                }
            ],
            "priority_areas": [
                {"title": "Deployment basics", "rationale": "Practice serving a model."}
            ],
            "learning_suggestions": [
                {
                    "title": "Deploy a small model",
                    "description": "Package and serve a trained model.",
                    "project": "Build a documented prediction API.",
                }
            ],
        }
        completion = make_completion(
            f"Here is the analysis:\n```json\n{json.dumps(provider_analysis)}\n```"
        )

        with (
            patch.object(settings, "sarvam_api_key", "test-key"),
            patch("app.services.skill_gap.SarvamAI") as client_factory,
            self.assertLogs("app.services.skill_gap", level="WARNING") as captured,
        ):
            client_factory.return_value.chat.completions.return_value = completion
            response = self.client.post("/api/v1/skill-gap/analyze", json=self.payload)

        self.assertEqual(response.status_code, 200, response.text)
        analysis = response.json()["analysis"]
        self.assertEqual(analysis["industry_expectations"][0]["importance"], "critical")
        self.assertEqual(
            analysis["industry_expectations"][0]["reason"],
            "It supports common machine-learning workflows.",
        )
        self.assertEqual(analysis["missing_skills"], [])
        self.assertIn("omitted missing_skills", "\n".join(captured.output))

    def test_rejects_invalid_json_without_logging_response_content(self) -> None:
        malformed_content = "```json\n{\"summary\": \n```"
        completion = make_completion(malformed_content)

        with (
            patch.object(settings, "sarvam_api_key", "test-key"),
            patch("app.services.skill_gap.SarvamAI") as client_factory,
            self.assertLogs("app.services.skill_gap", level="WARNING") as captured,
        ):
            client_factory.return_value.chat.completions.return_value = completion
            response = self.client.post("/api/v1/skill-gap/analyze", json=self.payload)

        self.assertEqual(response.status_code, 502)
        self.assertIn("not valid JSON", "\n".join(captured.output))
        self.assertNotIn(malformed_content, "\n".join(captured.output))

    def test_rejects_missing_importance_and_reason_instead_of_fabricating_them(self) -> None:
        provider_analysis = {
            "summary": "Build practical ML deployment experience next.",
            "industry_expectations": [{"name": "Python"}],
            "missing_skills": [],
            "priority_areas": [
                {"title": "Deployment basics", "rationale": "Practice serving a model."}
            ],
            "learning_suggestions": [
                {
                    "title": "Deploy a small model",
                    "description": "Package and serve a trained model.",
                    "project": "Build a documented prediction API.",
                }
            ],
        }
        completion = make_completion(json.dumps(provider_analysis))

        with (
            patch.object(settings, "sarvam_api_key", "test-key"),
            patch("app.services.skill_gap.SarvamAI") as client_factory,
            self.assertLogs("app.services.skill_gap", level="WARNING") as captured,
        ):
            client_factory.return_value.chat.completions.return_value = completion
            response = self.client.post("/api/v1/skill-gap/analyze", json=self.payload)

        self.assertEqual(response.status_code, 502)
        validation_log = "\n".join(captured.output)
        self.assertIn("importance", validation_log)
        self.assertIn("reason", validation_log)
        self.assertEqual(client_factory.return_value.chat.completions.call_count, 2)

    def test_retries_incomplete_analysis_with_sarvam(self) -> None:
        incomplete_analysis = {
            "summary": "Build practical ML deployment experience next.",
            "industry_expectations": [{"name": "Python"}],
            "missing_skills": [],
            "priority_areas": [
                {"title": "Deployment basics", "rationale": "Practice serving a model."}
            ],
            "learning_suggestions": [
                {
                    "title": "Deploy a small model",
                    "description": "Package and serve a trained model.",
                    "project": "Build a documented prediction API.",
                }
            ],
        }
        completed_analysis = {
            **incomplete_analysis,
            "industry_expectations": [
                {
                    "name": "Python",
                    "importance": "critical",
                    "reason": "It supports common machine-learning workflows.",
                }
            ],
        }

        with (
            patch.object(settings, "sarvam_api_key", "test-key"),
            patch("app.services.skill_gap.SarvamAI") as client_factory,
        ):
            client_factory.return_value.chat.completions.side_effect = [
                make_completion(json.dumps(incomplete_analysis)),
                make_completion(json.dumps(completed_analysis)),
            ]
            response = self.client.post("/api/v1/skill-gap/analyze", json=self.payload)

        self.assertEqual(response.status_code, 200, response.text)
        self.assertEqual(
            response.json()["analysis"]["industry_expectations"][0]["reason"],
            "It supports common machine-learning workflows.",
        )
        completion_call = client_factory.return_value.chat.completions
        self.assertEqual(completion_call.call_count, 2)
        correction = completion_call.call_args_list[1].kwargs["messages"][-1]["content"]
        self.assertIn("complete replacement", correction)


if __name__ == "__main__":
    unittest.main()
