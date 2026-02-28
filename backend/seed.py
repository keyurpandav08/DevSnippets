"""Seed script for DevSnippets sample data."""

from __future__ import annotations

from app import create_app
from models import Snippet, db


def seed_data() -> None:
    """Populate database with sample snippets."""
    app = create_app()
    with app.app_context():
        db.drop_all()
        db.create_all()

        snippets = [
            Snippet(
                title="Python: List Comprehension Example",
                description="Create a transformed list from source data.",
                language="python",
                code_content=(
                    "numbers = [1, 2, 3, 4]\n"
                    "squared = [n * n for n in numbers]\n"
                    "print(squared)\n"
                ),
            ),
            Snippet(
                title="Python: Intentional Style Issues",
                description="Contains indentation and None comparison issue.",
                language="python",
                code_content=(
                    "import math\n\n"
                    "def check(value):\n"
                    "  if value == None:\n"
                    "        print('value is none')\n"
                ),
            ),
            Snippet(
                title="Java: Clean Greeting Service",
                description="Simple class with proper semicolon usage.",
                language="java",
                code_content=(
                    "public class GreetingService {\n"
                    "    public String messageFor(String name) {\n"
                    "        return \"Hello, \" + name;\n"
                    "    }\n"
                    "}\n"
                ),
            ),
            Snippet(
                title="Java: Common Bugs",
                description="Intentional issues for rule-based analyzer.",
                language="java",
                code_content=(
                    "public class Buggy {\n"
                    "    public static void main(String[] args) {\n"
                    "        String role = \"admin\";\n"
                    "        if (role == \"admin\") {\n"
                    "            System.out.println(\"is admin\")\n"
                    "        }\n"
                    "    }\n"
                    "}\n"
                ),
            ),
            Snippet(
                title="JavaScript: Loose Equality Example",
                description="Demonstrates == versus === issue.",
                language="javascript",
                code_content=(
                    "const count = '1'\n"
                    "if (count == 1) {\n"
                    "  console.log('matched')\n"
                    "}\n"
                ),
            ),
            Snippet(
                title="SQL: Basic User Query",
                description="Simple SQL query snippet.",
                language="sql",
                code_content=(
                    "SELECT *\n"
                    "FROM users\n"
                    "WHERE is_active = 1;\n"
                ),
            ),
        ]

        db.session.bulk_save_objects(snippets)
        db.session.commit()
        print("Seeded 6 snippets into devsnippets.db")


if __name__ == "__main__":
    seed_data()
