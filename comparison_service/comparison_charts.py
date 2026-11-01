# comparison_charts.py
"""
Static PNG charts for the comparison page, returned as data URIs so nothing is written to disk
(Render's disk is ephemeral and the page loads the images straight from the JSON response).

Uses matplotlib's object-oriented API only (no pyplot global state), so concurrent requests are safe.
Company A is always categorical slot 1 (blue) and Company B slot 2 (orange) - a validated pair.
"""
import base64
import io
import logging
import math

from matplotlib.backends.backend_agg import FigureCanvasAgg
from matplotlib.colors import LinearSegmentedColormap
from matplotlib.figure import Figure
from matplotlib.lines import Line2D
from matplotlib.patches import Patch
from matplotlib.ticker import FuncFormatter

from comparison_engine import METRICS

logger = logging.getLogger(__name__)

COLOR_A = '#2a78d6'
COLOR_B = '#eb6834'
TEXT = '#0b0b0b'
TEXT_2 = '#52514e'
MUTED = '#8a8984'
GRID = '#e8e7e2'
NEUTRAL = '#f0efec'
MISSING = '#f7f7f5'
SURFACE = '#ffffff'
DPI = 120
MULTIPLES = {'current_ratio', 'debt_ebitda'}
# The page shows charts two-up (~half the image's pixel width), so text is sized for that scale.
FONT_TITLE = 19
FONT_SUBTITLE = 13
FONT_PANEL = 14
FONT_LABEL = 13
FONT_SMALL = 12
HEADER_INCHES = 1.45  # vertical room reserved for title, subtitle and legend row


def format_value(metric, value):
    if value is None:
        return 'N/A'
    if metric in MULTIPLES:
        return f'{value:.2f}x'
    return f'{value * 100:.1f}%'


def _scale(metric):
    return 1 if metric in MULTIPLES else 100


def _short(name, limit=18):
    return name if len(name) <= limit else name[:limit - 1] + '…'


def _figure(width, height):
    fig = Figure(figsize=(width, height), dpi=DPI, facecolor=SURFACE)
    FigureCanvasAgg(fig)
    return fig


def _style(ax):
    for side in ('top', 'right'):
        ax.spines[side].set_visible(False)
    for side in ('left', 'bottom'):
        ax.spines[side].set_color(GRID)
    ax.tick_params(colors=TEXT_2, labelsize=FONT_LABEL, length=0)
    ax.set_facecolor(SURFACE)


def _title(fig, title, subtitle=None):
    fig.text(0.01, 0.985, title, ha='left', va='top', fontsize=FONT_TITLE, fontweight='bold', color=TEXT)
    if subtitle:
        fig.text(0.01, 0.985 - 0.42 / fig.get_figheight(), subtitle, ha='left', va='top', fontsize=FONT_SUBTITLE, color=TEXT_2)


def _plot_top(fig):
    """Top edge (figure fraction) for the plotting area, leaving HEADER_INCHES for the header."""
    return 1 - HEADER_INCHES / fig.get_figheight()


def _legend(fig, handles):
    # Its own row under the subtitle, so long titles or company names never collide with it.
    fig.legend(handles=handles, loc='upper left', bbox_to_anchor=(0.0, 0.985 - 0.78 / fig.get_figheight()), frameon=False,
               ncol=len(handles), fontsize=FONT_LABEL, labelcolor=TEXT)


def _to_data_uri(fig):
    buf = io.BytesIO()
    fig.savefig(buf, format='png', facecolor=SURFACE, bbox_inches='tight', pad_inches=0.2)
    return 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode('ascii')


def ratio_bars(metrics, name_a, name_b, year):
    """Small multiples: the raw ratio values side by side, one panel per ratio (ratios have different units)."""
    fig = _figure(9, 6.6)
    axes = fig.subplots(2, 3)
    for ax, m in zip(axes.flat, metrics):
        _style(ax)
        ax.spines['left'].set_visible(False)
        scale = _scale(m['metric'])
        values = [m['company_a_value'], m['company_b_value']]
        heights = [v * scale if v is not None else 0.0 for v in values]
        ax.bar([0, 1], heights, width=0.36, color=[COLOR_A, COLOR_B], linewidth=0)
        ax.axhline(0, color=MUTED, linewidth=0.8)
        top, bottom = max(heights + [0.0]), min(heights + [0.0])
        span = (top - bottom) or 1.0
        ax.set_ylim(bottom - (0.18 * span if bottom < 0 else 0), top + 0.25 * span)
        ax.set_xlim(-0.75, 1.75)
        ax.set_yticks([])
        # Short tick labels keep the pair apart; the legend above carries the full names.
        ax.set_xticks([0, 1], [_short(name_a, 8), _short(name_b, 8)])
        ax.tick_params(axis='x', labelsize=FONT_SMALL)
        for x, v, h in zip((0, 1), values, heights):
            if v is None:
                ax.text(x, 0.04 * span, 'N/A', ha='center', va='bottom', fontsize=FONT_LABEL, color=MUTED)
            elif h >= 0:
                ax.text(x, h + 0.04 * span, format_value(m['metric'], v), ha='center', va='bottom', fontsize=FONT_LABEL, color=TEXT)
            else:
                ax.text(x, h - 0.04 * span, format_value(m['metric'], v), ha='center', va='top', fontsize=FONT_LABEL, color=TEXT)
        hint = '\n(lower is better)' if not m['higher_is_better'] else ''
        ax.set_title(m['label'] + hint, loc='left', fontsize=FONT_PANEL, color=TEXT, pad=8)
    for ax in list(axes.flat)[len(metrics):]:
        ax.set_visible(False)
    _title(fig, f'Financial ratios — {year}', 'Values as calculated from each file')
    _legend(fig, [Patch(color=COLOR_A, label=_short(name_a, 28)), Patch(color=COLOR_B, label=_short(name_b, 28))])
    fig.subplots_adjust(top=_plot_top(fig) - 0.4 / fig.get_figheight(), hspace=0.8, wspace=0.25, left=0.02, right=0.98, bottom=0.06)
    return _to_data_uri(fig)


def score_gap(metrics, name_a, name_b, year):
    """Diverging bars: how far each company leads on each ratio, in score points."""
    fig = _figure(9, 5.4)
    ax = fig.add_subplot()
    _style(ax)
    rows = list(reversed(metrics))
    for i, m in enumerate(rows):
        if m['company_a_score'] is None:
            ax.text(0, i, 'N/A', ha='center', va='center', fontsize=FONT_LABEL, color=MUTED)
            continue
        gap = m['company_a_score'] - m['company_b_score']
        color = COLOR_A if gap > 0 else COLOR_B if gap < 0 else MUTED
        ax.barh(i, gap, height=0.38, color=color, linewidth=0)
        offset = 3 if gap >= 0 else -3
        ax.text(gap + offset, i, f'{abs(gap):.0f}', ha='left' if gap >= 0 else 'right', va='center', fontsize=FONT_LABEL, color=TEXT)
    ax.axvline(0, color=MUTED, linewidth=1)
    ax.set_xlim(-115, 115)
    ax.set_ylim(-0.6, len(rows) - 0.4)
    ax.set_yticks(range(len(rows)), [m['label'] for m in rows])
    ax.set_xticks([-100, -50, 0, 50, 100], ['100', '50', '0', '50', '100'])
    ax.xaxis.grid(True, color=GRID, linewidth=0.8)
    ax.set_axisbelow(True)
    ax.spines['left'].set_visible(False)
    ax.annotate(f'← {_short(name_b, 24)} leads', xy=(0.0, -0.15), xycoords='axes fraction', ha='left', fontsize=FONT_LABEL, color=TEXT_2)
    ax.annotate(f'{_short(name_a, 24)} leads →', xy=(1.0, -0.15), xycoords='axes fraction', ha='right', fontsize=FONT_LABEL, color=TEXT_2)
    _title(fig, f'Who leads on each ratio — {year}', 'Gap between the two 0–100 scores, in points')
    _legend(fig, [Patch(color=COLOR_A, label=f'{_short(name_a, 22)} leads'), Patch(color=COLOR_B, label=f'{_short(name_b, 22)} leads')])
    fig.subplots_adjust(top=_plot_top(fig), left=0.25, right=0.97, bottom=0.17)
    return _to_data_uri(fig)


def ratio_trend(trend, name_a, name_b):
    """Small multiples: each ratio over every year both files cover."""
    fig = _figure(9, 6.6)
    axes = fig.subplots(2, 3)
    years = [t['year'] for t in trend]
    xs = list(range(len(years)))
    for ax, (key, label, _, _, higher) in zip(axes.flat, METRICS):
        _style(ax)
        scale = _scale(key)
        for series, color in (('company_a', COLOR_A), ('company_b', COLOR_B)):
            ys = [t[series][key] * scale if t[series][key] is not None else math.nan for t in trend]
            ax.plot(xs, ys, color=color, linewidth=1.2, marker='o', markersize=5,
                    markeredgecolor=SURFACE, markeredgewidth=1.2)
        ax.set_xticks(xs, years)
        ax.yaxis.set_major_formatter(FuncFormatter(
            (lambda v, _: f'{v:.1f}x') if key in MULTIPLES else (lambda v, _: f'{v:.0f}%')))
        ax.yaxis.grid(True, color=GRID, linewidth=0.8)
        ax.set_axisbelow(True)
        ax.set_xlim(-0.3, len(xs) - 0.7)
        hint = '\n(lower is better)' if not higher else ''
        ax.set_title(label + hint, loc='left', fontsize=FONT_PANEL, color=TEXT, pad=8)
    _title(fig, 'Ratio trend by year', 'Every year present in both files')
    _legend(fig, [Line2D([], [], color=COLOR_A, linewidth=2, marker='o', label=_short(name_a, 28)),
                  Line2D([], [], color=COLOR_B, linewidth=2, marker='o', label=_short(name_b, 28))])
    fig.subplots_adjust(top=_plot_top(fig) - 0.4 / fig.get_figheight(), hspace=0.8, wspace=0.4, left=0.08, right=0.98, bottom=0.06)
    return _to_data_uri(fig)


def score_heatmap(trend, name_a, name_b):
    """Ratio x year grid of Company A's 0-100 score: blue where A leads, orange where B leads, gray when even."""
    labels = [m[1] for m in METRICS]
    years = [t['year'] for t in trend]
    grid = [[next(r['company_a_score'] for r in t['metrics'] if r['metric'] == key) for t in trend] for key, *_ in METRICS]
    fig = _figure(9, 5.4)
    ax = fig.add_subplot()
    cmap = LinearSegmentedColormap.from_list('a_vs_b', [COLOR_B, NEUTRAL, COLOR_A])
    cmap.set_bad(MISSING)
    values = [[math.nan if v is None else v for v in row] for row in grid]
    image = ax.imshow(values, cmap=cmap, vmin=0, vmax=100, aspect='auto')
    for i, row in enumerate(grid):
        for j, v in enumerate(row):
            ax.text(j, i, 'N/A' if v is None else f'{v:.0f}', ha='center', va='center', fontsize=FONT_LABEL,
                    color=MUTED if v is None else TEXT)
    ax.set_xticks(range(len(years)), years)
    ax.set_yticks(range(len(labels)), labels)
    ax.set_xticks([x - 0.5 for x in range(1, len(years))], minor=True)
    ax.set_yticks([y - 0.5 for y in range(1, len(labels))], minor=True)
    ax.grid(which='minor', color=SURFACE, linewidth=2.5)
    ax.tick_params(which='both', length=0, colors=TEXT_2, labelsize=FONT_LABEL)
    for spine in ax.spines.values():
        spine.set_visible(False)
    bar = fig.colorbar(image, ax=ax, ticks=[0, 50, 100], fraction=0.04, pad=0.03)
    bar.ax.set_yticklabels([f'{_short(name_b, 16)} leads', 'Even', f'{_short(name_a, 16)} leads'], fontsize=FONT_SMALL, color=TEXT_2)
    bar.outline.set_visible(False)
    _title(fig, 'Relative score by year', f'{_short(name_a, 28)}’s score out of 100 ({_short(name_b, 28)} has the rest)')
    fig.subplots_adjust(top=_plot_top(fig), left=0.25, right=0.93, bottom=0.08)
    return _to_data_uri(fig)


def build_charts(data):
    """Returns ({visualization_key: data_uri}, [warnings]). A chart that fails is skipped, not fatal."""
    name_a, name_b = data['company_a']['company'], data['company_b']['company']
    comparison, trend = data['comparison'], data['trend']
    jobs = {
        'bar_comparison': lambda: ratio_bars(comparison['metrics'], name_a, name_b, comparison['year']),
        'performance_difference': lambda: score_gap(comparison['metrics'], name_a, name_b, comparison['year']),
    }
    if len(trend) >= 2:
        jobs['trend'] = lambda: ratio_trend(trend, name_a, name_b)
        jobs['heatmap'] = lambda: score_heatmap(trend, name_a, name_b)
    charts, warnings = {}, []
    for key, job in jobs.items():
        try:
            charts[key] = job()
        except Exception:
            logger.exception('Chart %s failed', key)
            warnings.append(f'The {key.replace("_", " ")} chart could not be generated.')
    return charts, warnings
