function zerosLike(arr) {
    return Array.from(
        { length: arr.length },
        () => Array(arr[0].length).fill(0)
    );
}

class Board {
    constructor(initialLattice) {
        this.matrix = initialLattice;
        this.n = this.matrix.length;
        this.m = this.matrix[0].length;
        this.desp = [-1, 0, 1];
    }

    update() {
        const newMatrix = zerosLike(this.matrix);
        for (let i = 0; i < this.n; i++) {
            for (let j = 0; i < this.m; j++) {
                let k = this.calcNeighbors(i, j);
                let s = this.matrix[i][j];
                if ((s === 1 && (k === 2 || k === 3)) || (s === 0 && k === 3)) {
                    newMatrix[i][j] = 1;
                }
                else {
                    newMatrix[i][j] = 0;
                }
            }
        }
        this.matrix = newMatrix;
    }

    calcNeighbors(i, j) {
        let neighbors = 0;
        for (let l = 0; l < this.desp.length; l++) {
            for (let m = 0; m < this.desp.length; m++) {
                let di = this.desp[l]
                let dj = this.desp[m]
                if (di != 0 || dj != 0) {
                    neighbors += this.matrix[(i + di + this.n) % this.n][(j + dj + this.m) % this.m];
                }
            }
        }
        return neighbors;
    }
}

export { Board };