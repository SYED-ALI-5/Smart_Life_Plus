import click
from app import create_app
from app.services.seed_service import seed_database
from app.utils.extensions import db


@click.group()
def cli():
    pass


@cli.command()
def seed():
    app = create_app()
    with app.app_context():
        result = seed_database()
        click.echo(f"Database seeded successfully!")
        click.echo(f"  Users: {result['users']}")
        click.echo(f"  Health Data: {result['health_data']}")
        click.echo(f"  Predictions: {result['predictions']}")
        click.echo(f"  Chat Logs: {result['chat_logs']}")


if __name__ == "__main__":
    cli()