/** Homepage copy. Personal details (name, links) come from src/config/site.ts. */
export const homeContent = {
  hero: {
    /** The two lines of the oversized name. */
    name: ['Ethan', 'Kazenske'],
    /** Short introduction beside the surname. Each item is its own line on wide screens. */
    intro: ['Computer science at Purdue.', 'I build software, robots, and simulations.'],
  },
  /**
   * The projects the cobalt line runs through after your photo, top to bottom, by
   * folder name. Photos alternate sides: your photo on the right, then left, right…
   * Published projects left out of this list appear as rows underneath.
   */
  sequence: ['lei', 'checkpoint', 'friendhand', 'orbital-simulator', 'nasa-suits'],
  project: {
    linkLabel: 'View project',
    /** Shown in a project's frame until it has a cover image or clip. */
    mediaPending: 'Photo to come',
  },
  portrait: {
    /** Link at the end of the text revealed when someone hovers over or taps your photo. */
    linkLabel: 'More about me',
  },
};
