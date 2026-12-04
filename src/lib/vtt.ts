/**
 * Turns a WebVTT caption file into transcript paragraphs.
 * Cue text is joined; a pause of 1.5 s or more between cues starts a new paragraph.
 */
const seconds = (time: string) => time.split(':').reduce((total, part) => total * 60 + parseFloat(part), 0);

const decode = (text: string) =>
	text
		.replace(/<[^>]+>/g, '') // voice and styling tags, e.g. <v Stephan>
		.replace(/&nbsp;/g, ' ')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&amp;/g, '&');

export function vttToParagraphs(vtt: string): string[] {
	const cues: { start: number; end: number; text: string }[] = [];
	for (const block of vtt.replace(/\r/g, '').split(/\n{2,}/)) {
		const lines = block.split('\n');
		const timing = lines.findIndex((line) => line.includes('-->'));
		if (timing === -1) continue; // header, NOTE or STYLE block
		const [start, end] = lines[timing].split('-->').map((t) => seconds(t.trim().split(/\s+/)[0]));
		const text = decode(lines.slice(timing + 1).join(' ')).trim();
		if (text) cues.push({ start, end, text });
	}

	const paragraphs: string[][] = [];
	cues.forEach((cue, i) => {
		if (i === 0 || cue.start - cues[i - 1].end >= 1.5) paragraphs.push([]);
		paragraphs[paragraphs.length - 1].push(cue.text);
	});
	return paragraphs.map((p) => p.join(' '));
}
