"""Regenerates the app icons in assets/ (decision 2026-12-08).

The mark is a setlist: a gold play triangle by the song being played (cream)
and the next two songs (pink), on the app's dark background. Shapes stay
inside the adaptive-icon safe zone. Usage: python3 scripts/make-icons.py (needs Pillow)
"""
from pathlib import Path

from PIL import Image, ImageDraw

ASSETS = Path(__file__).resolve().parent.parent / 'assets'
SIZE = 1024
SCALE = 4  # draw large, then shrink: smooth edges
MARK = 0.74  # the mark's size, so it stays in the launcher's circle
BACKGROUND = (13, 10, 11, 255)  # COLORS.background #0d0a0b
GOLD = (242, 193, 78, 255)  # #f2c14e
CREAM = (246, 238, 233, 255)  # #f6eee9
PINK = (184, 91, 101, 255)  # #b85b65
WHITE = (255, 255, 255, 255)

BAR_HEIGHT = 72
ROW_GAP = 132
BAR_LEFT = 352
BAR_ENDS = (800, 704, 608)
TRIANGLE = (224, 304)  # left and right x


def draw_mark(colors):
    """The mark on a transparent canvas, colors = (triangle, first bar, other bars)."""
    big = SIZE * SCALE
    image = Image.new('RGBA', (big, big), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)

    def at(x, y):
        return ((SIZE / 2 + (x - SIZE / 2) * MARK) * SCALE, (SIZE / 2 + (y - SIZE / 2) * MARK) * SCALE)

    top = SIZE / 2 - ROW_GAP - BAR_HEIGHT / 2
    for row, end in enumerate(BAR_ENDS):
        y = top + row * ROW_GAP
        color = colors[1] if row == 0 else colors[2]
        box = [*at(BAR_LEFT, y), *at(end, y + BAR_HEIGHT)]
        draw.rounded_rectangle(box, radius=BAR_HEIGHT / 2 * MARK * SCALE, fill=color)
    middle = top + BAR_HEIGHT / 2
    half = 52
    left, right = TRIANGLE
    points = [(left, middle - half), (right, middle), (left, middle + half)]
    draw.polygon([at(x, y) for x, y in points], fill=colors[0])
    return image.resize((SIZE, SIZE), Image.LANCZOS)


def main():
    colored = draw_mark((GOLD, CREAM, PINK))
    background = Image.new('RGBA', (SIZE, SIZE), BACKGROUND)
    Image.alpha_composite(background, colored).convert('RGB').save(ASSETS / 'icon.png')
    colored.save(ASSETS / 'android-icon-foreground.png')
    colored.save(ASSETS / 'splash-icon.png')
    background.save(ASSETS / 'android-icon-background.png')
    draw_mark((WHITE, WHITE, WHITE)).save(ASSETS / 'android-icon-monochrome.png')


if __name__ == '__main__':
    main()
