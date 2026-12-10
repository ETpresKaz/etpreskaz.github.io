/** Fixed-capacity ring buffer of trail points (world metres). Oldest points drop off. */
export class Trail {
  private readonly xs: Float64Array;
  private readonly ys: Float64Array;
  private start = 0;
  length = 0;

  constructor(readonly capacity: number) {
    this.xs = new Float64Array(capacity);
    this.ys = new Float64Array(capacity);
  }

  push(x: number, y: number): void {
    const i = (this.start + this.length) % this.capacity;
    this.xs[i] = x;
    this.ys[i] = y;
    if (this.length < this.capacity) this.length++;
    else this.start = (this.start + 1) % this.capacity;
  }

  clear(): void {
    this.start = 0;
    this.length = 0;
  }

  /** Visits points oldest first. */
  forEach(fn: (x: number, y: number, index: number) => void): void {
    for (let k = 0; k < this.length; k++) {
      const i = (this.start + k) % this.capacity;
      fn(this.xs[i]!, this.ys[i]!, k);
    }
  }
}
