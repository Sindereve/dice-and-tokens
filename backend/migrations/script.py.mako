"""${message}."""

% if 'op.' in (upgrades or '') + (downgrades or ''):
from alembic import op
% endif
% if 'sa.' in (upgrades or '') + (downgrades or ''):
import sqlalchemy as sa
% endif
${imports if imports else ""}

revision = ${repr(up_revision)}
down_revision = ${repr(down_revision)}
branch_labels = ${repr(branch_labels)}
depends_on = ${repr(depends_on)}


def upgrade() -> None:
    """Upgrade schema."""
    ${upgrades if upgrades and upgrades.strip() != "pass" else ""}


def downgrade() -> None:
    """Downgrade schema."""
    ${downgrades if downgrades and downgrades.strip() != "pass" else ""}
