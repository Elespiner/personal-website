---
title: "Simulating the Ising Model"
description: "A guide to simulate the Ising model with the Metropolis algorithm"
pubDate: 2026-12-31
writeDate: 2026-01-31
tags: ["mathematics", "physics", "biology", "computer science"]
type: "article"
lang: "en"
---


This is in an article that can be viewed as a tutorial or guide to simulate the Ising model using the Metropolis Algorithm. The code in particular is going to be in Julia, but we'll treat the problem in a general enough way so it's fairly easy to replicate in Python or any other language of your preference.

## The Ising Model

The Ising Model is a model from statistical physics that was proposed originally to study the behavior of ferromagnetic materials. Here we'll be interested in the two-dimensional model, which is proved to have a phase transition.

We can describe the two-dimensional Ising model as a grid or lattice $S$ of $N$ spins. We denote a spin by $\sigma_i$ for $i\in\{1,2,\dots, N\}$, where $\sigma_i\in\{-1,1\}$. We can visualize the lattice as an $L\times L$ matrix where $L^2=N$.  So for example, a posible state for a $4\times 4$ square system could be
$$
S=
\begin{bmatrix}
    +1 & +1 & -1 & +1\\
    +1 & -1& -1 & + 1\\
    -1 & +1& -1& +1\\
    -1 & +1 & -1 & -1
\end{bmatrix}
$$
We also call the state $+1$ _spin up_ and $-1$ _spin down_. It will be convenient to define a vector $\sigma=(\sigma_1,\dots,\sigma_n)^T\in\{-1,1\}^N$ which represents the state of our system. 

So if its still not clear what we mean by all this things it might be a good moment to clarify what are we trying to model here. A ferromagnetic material is essentially a material that is capable of becoming magnetized, meaning that it can have a magnetic field of its own, and even work as a magnet or be attracted to magnets.

We can think that the reason a material is not always _magnetized_ is because its individual atomic magnetic fields (the spins) are not aligned, so all their contributions to the overall magnetic field cancel out. But if are able to align most of the spins in one direction, either $+1$ or $-1$ we'll get a magnetized material. To be more precise we define the **magnetization** to be and average of all the spins in the grid.
$$
m=\frac{1}{N}\sum_{i=1}^N\sigma_i
$$
in this context, magnetization is called a order parameter, because if its absolute value is close to 1, we can say that the systems is ordered, while is not if $m\to 0$.

Next we will see how te behavior of the spins depends on a control parameter: the temperature. For this we have to define the energy of a system, which is given by its **Hamiltonian**
$$
H(\sigma) = -\sum_{\langle i, j\rangle} J_{ij} \sigma_i\sigma_j - 
\mu\sum_{i=1}^N B_i\sigma_i
$$
where $\mu$ is the magnetic moment, $B_i$ is the magnetic field in site $i$, and $J_{ij}$ is a coupling factor between spins $\sigma_i$ and $\sigma_j$. Also, notation $\langle i,j\rangle$ means that the sum is done considering only the pairs $(i,j)$ such that $\sigma_i$ and $\sigma_j$ are direct neighbors i.e they are contiguous in the lattice. This way, in an infinite grid every spin has 4 neighbors: up, down, left and right.

Going forward we will consider that there is no magnetic field at all, and also that the factor $J_{ij}$ is a constant, independent of the spin pair. Therefore the Hamiltonian is simply
$$
H(\sigma) = - J \sum_{\langle i, j\rangle} \sigma_i\sigma_j
$$
If $J>0$ the system is called **ferromagnetic** and if $J<0$ it is called **antiferromagnetic**.

The probability of finding the system in a given state $\sigma$, is given by Boltzmann's distribution. Its probability density is
$$
p(\sigma) = \frac{1}{Z} e^{-H(\sigma)\beta}
$$
where $\beta=1/kT$, with $k$ Boltzmann's constant and $T$ the temperature bath of the system.

The normalization constant $Z$ is the sum over all posible states and its called the **partition function**
$$
Z=\sum_{\sigma}e^{-H(\sigma)\beta}
$$
I recommend you check the probability distribution $p$ matches what your intuition would expect. As we'll se later in the simulations with the algorithm, the temperature conditions which distributions states are most likely given their energy.
## The Metropolis Algorithm

### The general Metropolis-Hastings algorithm

This algorithm is an MCMC method for sampling from probability distributions where direct sampling is difficult. It was first proposed by Metropolis et al. (1953). You may see it's sometimes called the $\text{M(RT)}^2$ algorithm, standing for the initials of the five authors of the original paper. The method was later generalized by Hastings (1970).

So let's suppose we have a random variable $X$, and we want to sample from a probability distribution $p$. The main reason why we wouldn't be able to easily sample from such distribution is that we don't know the normalization constant. This means that we don't know a closed formula for the probability density $p(x)$ but we know $g(x)$ instead which is proportional to $p(x)$ but 
$$
\int_{-\infty}^\infty g(x)dx=Z\neq 1
$$
for the continuous case, or 
$$
\sum_{i\in I} g(x_i)=Z\neq 1
$$
for the discrete case. Since $p(x)=\frac{1}{Z}g(x)$ we only would have to compute the sum or the integral to get $Z$. However, it is not always easy, possible or efficient to do so.

The idea of the algorithm is to define a homogeneous Markov chain such that its stationary distribution is exactly $p$. This way we would generate a sequence of random variables $(x_1,\dots,x_n)$ such that $x_n\sim p(x)$ when $n\to\infty$. There are many ways to define this chain, and the algorithm is one of them that is very simple and useful.

We start by defining a proposal distribution $q(x'\mid x)$, which can be nearly any distribution. From this distribution we will draw candidates $x^*$ for the next state of the chain. We will define the **acceptance probability** of this candidate as
$$
    A(x_{i-1}\to x^*)=\min\left(1, \frac{p(x^*)}{p(x_{i-1})}\frac{q(x_{i-1}\mid x^*)}{q(x^*\mid x_{i-1})}\right)
$$

<div class="algorithm-image-container">
    <img
        src="/images/metropolis_dark.png"
        class="algorithm-dark"
    />
    <img
        src="/images/metropolis_light.png"
        class="algorithm-light"
    />
</div>

We could also define a stop criteria for the convergence of the sequence. The theory says that this chain always converges eventually, but that rate of convergence could depend on our proposal distribution $q$.

It is important to note that the term $\frac{p(x^*)}{p(x_{i-1})}$ can be computed since the normalization constant cancels out. Also, it is a common choice to use a symmetric distribution for $q$, meaning a density such that
$$q(x^*\mid x_{i-1})=q(x_{i-1}\mid x^*)$$
In this case the acceptance probability equation gives
$$A(x_{i-1}\to x^*)=\min\left(1,\frac{p(x^*)}{p(x_{i-1})}\right)$$
The case where $q$ is not symmetric was the one Hastings generalized in 1970, so the symmetric case is often just called the Metropolis algorithm.
### The algorithm for the Ising model

In the case of the two-dimensional Ising model, we would like to use the Metropolis algorithm to find an equilibrium state of the distribution given an initial configuration of spins and a temperature bath $T$. We could even interpret the evolution of the chain as an evolution of the system in time.

We will chose a symmetric proposal distribution given by
$$
q(x^*\mid x_{i-1})=
\begin{cases}
\frac{1}{N}, &\text{if }x^*\text{differs from }x_{i-1}\text{ exactly in one spin}  \\0,&\text{in other case}
\end{cases}
$$
This way, we will draw candidates from a uniform distribution, where the candidate consists in flipping a single spin.

Since $q$ is symmetric, the acceptance probability is simply
$$
A(x_{i-1}\to x^*)=\min(1,e^{-\Delta H/kT})
$$
Where $\Delta H=H(x^*)-H(x_{i-1})$. The next algorithm gives this particular case for the method. To understand it, I recommend you first try to implement it in pseudocode by yourself, thinking that you have to just select a random spin, and flip it with the acceptance probability.

<div class="algorithm-image-container">
    <img
        src="/images/metropolis_ising_dark.png"
        class="algorithm-dark"
    />
    <img
        src="/images/metropolis_ising_light.png"
        class="algorithm-light"
    />
</div>

Que say that an _iteration_ of the algorithm has passed when every spin has had the opportunity to be selected and flipped at least once, this is also called a _Monte Carlo Sweep_ (MCS). So an MCS is equivalent to $N$ spin flip attempts. This way, we can express the time complexity of the algorithm to be $\mathcal O(N\times M)$ where $N$ is the number of spins and $M$ is the number of iterations.

## An Implementation

As stated before, this implementation is in Julia. The code is available [here](https://github.com/Elespiner/ipre-bacterias/blob/main/metropolis_algorithm.ipynb), though with comments in Spanish. You will need basically two packages: `Random` and `Plots`. You can import them like

```julia
using Plots
using Random
```

So first thing, we have to decide how are we going to represent our system, and the obvious option is a 2D array. We will consider an $N\times N$ lattice with $N=100$. We can consider different types of initial configuration lattices. For example

```julia
N = 100
lattice_unif = ones(Int, N, N) # uniform matrix
lattice_rand = rand((-1, 1), N, N) # randomly distributed matrix

init_random = rand(N, N)
lattice_n = zeros(Int, N, N)
lattice_n[init_random .>=0.75] .= 1
lattice_n[init_random .<0.75] .= -1
lattice_n #lattice_n has 75% -1 spins and the rest is +1 spins.
```

You can visualize each one of these just by typing `display(lattice_unif)` or something like

```julia
heatmap(lattice_n, colorbar=false, color=[:green, :magenta], clims=(0,1))
```

Now, the first function we can define is a function that calculates the energy, that is the Hamiltonian $H(\sigma)$. This is not absolutely trivial, because we are in a finite system, and that means that we have to choose boundary conditions, that is what are the contributions of the neighboring spins that are in the border of the system.

The usual choice for boundary conditions in this context are **periodic boundary conditions**, which consists in _connecting_ the spins in the border with the one in the opposite border. This is the usual choice because it simulates an infinite system (in the thermodynamic limit), but you are free to try other conditions.

This periodic boundary conditions connect the upper boundary with the lower one, and the right one with the left one. One can imagine this as folding the 2D lattice into a torus shape.

And implementation of the `get_energy` function is as follows.

```julia
function get_energy(lattice, J=1)
    N, M = size(lattice)
    energy = 0.0
  
    @inbounds for i in 1:N
        for j in 1:M
            neighbors = 0
  
            # up neighbor
            neighbors += (i > 1) ? lattice[i-1, j] : lattice[N, j]
            # down neighbor
            neighbors += (i < N) ? lattice[i+1, j] : lattice[1, j]
            # left neighbor
            neighbors += (j > 1) ? lattice[i, j-1] : lattice[i, M]
            # right neighbor
            neighbors += (j < M) ? lattice[i, j+1] : lattice[i, 1]
  
            energy -= J * lattice[i, j] * neighbors
        end
    end
  
    return energy / 2.0
end
```

We apply the periodic boundary conditions with the conditional operator `?:`, that does something like `condition ? result_if_condition : result_if_not_condition`. In the end we return `energy / 2.0` because in this function we counted every interaction twice, and the Hamiltonian only considers every spin-spin interaction once.

Alright, so now we get to our Metropolis implementation. This implementation looks very long, but it's written like that just for clarity.

```julia
function metropolis(spin_arr, times, T, energy, J=1, K=1)
    spin_arr = copy(spin_arr)
    net_spins = zeros(times)
    net_energy = zeros(times)
    N, M = size(spin_arr)
    beta = 1/(K*T)
    snapshots = []
  
    pasos_snapshot = Set([
        1,
        1 + div(times, 6),
        1 + div(2*times, 6),
        1 + div(3*times, 6),
        1+ div(4*times, 6),
        times
    ])
  
    current_net_spin = sum(spin_arr)
  
    for t in 1:times
        # We choose a random spin in the array
        x = rand(1:N)
        y = rand(1:M)
        spin_i = spin_arr[x, y] # initial state
        spin_f = -1*spin_i # final proposal state
  
        E_i = 0
        E_f = 0
  
        # Now we want to compute the change in energy
        if x > 1
            E_i += -J * spin_i * spin_arr[x-1, y]
            E_f += -J * spin_f * spin_arr[x-1, y]
        elseif x == 1
            E_i += -J * spin_i * spin_arr[N, y]
            E_f += -J * spin_f * spin_arr[N, y]
        end
        if x < N
            E_i += -J * spin_i * spin_arr[x+1, y]
            E_f += -J * spin_f * spin_arr[x+1, y]
        elseif x == N
            E_i += -J * spin_i * spin_arr[1, y]
            E_f += -J * spin_f * spin_arr[1, y]
        end
        if y > 1
            E_i += -J * spin_i * spin_arr[x, y-1]
            E_f += -J * spin_f * spin_arr[x, y-1]
        elseif y == 1
            E_i += -J * spin_i * spin_arr[x, M]
            E_f += -J * spin_f * spin_arr[x, M]
        end
        if y < M
            E_i += -J * spin_i * spin_arr[x, y+1]
            E_f += -J * spin_f * spin_arr[x, y+1]
        elseif y == M
            E_i += -J * spin_i * spin_arr[x, 1]
            E_f += -J * spin_f * spin_arr[x, 1]
        end
  
        dE = E_f - E_i
  
        # Now we decide wether we flip the spin or not
        if (dE > 0) && (rand() < exp(-beta*dE))
            spin_arr[x, y] = spin_f
            energy += dE
            current_net_spin += 2 * spin_f
        elseif (dE <= 0)
            spin_arr[x, y] = spin_f
            energy += dE
            current_net_spin += 2 * spin_f
        end

        net_spins[t] = current_net_spin
        net_energy[t] = energy
  
        if t in pasos_snapshot
            push!(snapshots, copy(spin_arr))
        end
    end
    return snapshots, net_spins, net_energy
end
```

So this function receives as input the initial spin array `spin_arr`, the number of iterations `times`, temperature bath `T` (in no specific units), and `J` and `K` which are $1$ by default. The function returns three arrays: `snapshots` is a list of arrays of snapshots in different arbitrary moments of the evolution of the chain so we can visualize it later, `net_spins` is an array which is a time series of the sum of all spins in each point in time (with this we can get the magnetization time series), and finally `net_energy` is a time series of the energy in each point in time. In practice we will not need all of this, but maybe only one of them, this is just an illustration.

For example, an execution of the function might look like

```julia
MCS = 50 # Monte Carlo Sweeps
  
snapshots, net_spins, net_energy = metropolis(lattice_n, N*N*MCS, 1.7, get_energy(lattice_n));
```

Next, you can generate a heatmap for each of the snapshots you got

```julia
p1 = heatmap(snapshots[1], title="t_1",   color=[:green, :magenta], colorbar=false, aspect_ratio=:equal)
p2 = heatmap(snapshots[2], title="t_2", color=[:green, :magenta], colorbar=false, aspect_ratio=:equal)
p3 = heatmap(snapshots[3], title="t_3",  color=[:green, :magenta], colorbar=false, aspect_ratio=:equal)
p4 = heatmap(snapshots[4], title="t_4",  color=[:green, :magenta], colorbar=false, aspect_ratio=:equal)
p5 = heatmap(snapshots[5], title="t_5",  color=[:green, :magenta], colorbar=false, aspect_ratio=:equal)
p6 = heatmap(snapshots[6], title="t_6",  color=[:green, :magenta], colorbar=false, aspect_ratio=:equal)
  
plot(p1, p2, p3, p4, p5, p6, layout=(2, 3), size=(800, 800))
```

and get something like

<p align="center">  
<img src="/images/snapshots.png" width="700">  
</p>


Since the time of the snapshots was arbitrary, it might not be the best for every temperature or MCS you choose, so I encourage you to change this part of the function

```julia
    pasos_snapshot = Set([
        1,
        1 + div(times, 6),
        1 + div(2*times, 6),
        1 + div(3*times, 6),
        1+ div(4*times, 6),
        times
    ])
```

In the image we can see that the order of the system is increasing because the temperature is relatively low. For reference the critical temperature with this parameters is $T_c\approx 2.27$. Try changing the temperature.

Another thing you can do is plot the magnetization and energy which is much more consistent and precise than observing the heatmaps.

```julia
using Plots.PlotMeasures
  
net_spins_sub  = (net_spins ./ N^2)[1:(N^2):end] 
net_energy_sub = net_energy[1:(N^2):end] # We take N^2 steps so we plot for each MCS in the horizontal axis
  
  
p_1 = plot(net_spins_sub,  xlabel="MCS", ylabel="Magnetization", legend=false)
p_2 = plot(net_energy_sub, xlabel="MCS", ylabel="Energy", legend=false)
  
p = plot(p_1, p_2, layout=(1, 2), size=(1000, 500), margin=5mm)
  
plot(p_1, p_2, layout=(1, 2), size=(1000, 500), margin=5mm)
```

<p align="center">  
<img src="/images/mag_energy_metropolis.png" width="700">  
</p>


Here it is clear that the system seeks to minimize its energy, and it has some random fluctuations in the process.
## What's next?

So, now what? There's plenty of things you can do now. One of them is to try to estimate some numbers called **critical exponents** for the Ising model. For this you can use a technique called **finite-size scaling**, and you will most likely get rid of the Metropolis algorithm and use one called Wolf's cluster algorithm. About all this topics I will probably write another time.
## Further Reading

### Theory

- Navarro, Danielle. 2023. “The Metropolis-Hastings Algorithm.” April 12, 2023. [https://blog.djnavarro.net/posts/2023-04-12_metropolis-hastings/](https://blog.djnavarro.net/posts/2023-04-12_metropolis-hastings/).
- Kalos, Whitlock - Monte Carlo Methods
- Daniel P. Arovas. _Thermodynamics and Statistical Mechanics_. https://phys.libretexts.org/Bookshelves/Thermodynamics_and_Statistical_Mechanic
- Timothy Budd. _Monte Carlo Techniques_. https://hef.ru.nl/~tbudd/mct/intro.html
- Landau & Binder. _A Guide to Monte Carlo Simulations in Statistical Physics_. 2021

### Interesting Applications

Some interesting applications in biology.

- Marc Weber y Javier Buceta. “_The cellular Ising model: a framework for phase transitions in multicellular environments_”. (2016)
- Kevin Simpson et al. “_Spatial biology of Ising-like synthetic genetic networks_” (2023)
- Pablo Guzmán. ipre-bacterias. 2026. https://github.com/elespiner/ipre-bacterias

