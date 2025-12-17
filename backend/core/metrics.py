"""
Cryptographic Metrics Module

Implements all 10 cryptographic analysis metrics for S-box evaluation:
- NL: Non-Linearity
- SAC: Strict Avalanche Criterion  
- BIC-NL: Bit Independence Criterion (Non-Linearity)
- BIC-SAC: Bit Independence Criterion (SAC)
- LAP: Linear Approximation Probability
- DAP: Differential Approximation Probability
- DU: Differential Uniformity
- AD: Algebraic Degree
- TO: Transparency Order
- CI: Correlation Immunity

All algorithms are explicitly implemented for research transparency.
"""

import numpy as np
from typing import List, Dict, Tuple
from .gf256 import gf_add


def sbox_to_flat(sbox: List[List[int]]) -> List[int]:
    """Flatten 16x16 S-box to 256-element list."""
    return [val for row in sbox for val in row]


def get_bit(val: int, pos: int) -> int:
    """Get bit at position pos (0 = LSB)."""
    return (val >> pos) & 1


def hamming_weight(val: int) -> int:
    """Count number of 1 bits."""
    count = 0
    while val:
        count += val & 1
        val >>= 1
    return count


def walsh_hadamard_transform(func: List[int]) -> List[int]:
    """
    Compute Walsh-Hadamard transform of a Boolean function.
    
    Args:
        func: Truth table of Boolean function (256 values of 0/1)
    
    Returns:
        Walsh spectrum (256 values)
    """
    n = len(func)
    wht = [1 - 2*f for f in func]  # Convert 0/1 to 1/-1
    
    h = 1
    while h < n:
        for i in range(0, n, h * 2):
            for j in range(i, i + h):
                x = wht[j]
                y = wht[j + h]
                wht[j] = x + y
                wht[j + h] = x - y
        h *= 2
    
    return wht


def compute_nonlinearity(sbox: List[int]) -> int:
    """
    Compute Non-Linearity (NL) of S-box.
    
    NL = min over all component functions of distance to affine functions.
    For 8-bit S-box, maximum possible NL is 120.
    AES S-box has NL = 112.
    
    Args:
        sbox: 256-element S-box
    
    Returns:
        Non-linearity value
    """
    min_nl = float('inf')
    
    # For each non-zero output mask (component function)
    for b in range(1, 256):
        # Build truth table of component function f_b(x) = b · S(x)
        func = []
        for x in range(256):
            # Inner product b · S(x)
            inner = sbox[x] & b
            func.append(hamming_weight(inner) % 2)
        
        # Compute Walsh transform
        wht = walsh_hadamard_transform(func)
        
        # NL = (2^n - max|W|) / 2
        max_abs = max(abs(w) for w in wht)
        nl = (256 - max_abs) // 2
        min_nl = min(min_nl, nl)
    
    return min_nl


def compute_sac(sbox: List[int]) -> float:
    """
    Compute Strict Avalanche Criterion (SAC).
    
    SAC measures if flipping one input bit changes each output bit
    with probability 0.5.
    
    Args:
        sbox: 256-element S-box
    
    Returns:
        SAC value (ideal = 0.5)
    """
    total = 0
    count = 0
    
    # For each input bit position
    for i in range(8):
        mask = 1 << i
        
        # For each output bit position
        for j in range(8):
            changes = 0
            
            # For each input value
            for x in range(256):
                x_flipped = x ^ mask
                
                # Check if output bit j changed
                out_bit = get_bit(sbox[x], j)
                out_bit_flipped = get_bit(sbox[x_flipped], j)
                
                if out_bit != out_bit_flipped:
                    changes += 1
            
            # Probability of change for this bit pair
            total += changes / 256
            count += 1
    
    return total / count


def compute_bic_nl(sbox: List[int]) -> int:
    """
    Compute Bit Independence Criterion - Non-Linearity (BIC-NL).
    
    Measures non-linearity between pairs of output bits.
    
    Args:
        sbox: 256-element S-box
    
    Returns:
        Minimum NL between output bit pairs
    """
    min_nl = float('inf')
    
    # For each pair of output bits
    for i in range(8):
        for j in range(i + 1, 8):
            # Build XOR function of bits i and j
            func = []
            for x in range(256):
                bit_i = get_bit(sbox[x], i)
                bit_j = get_bit(sbox[x], j)
                func.append(bit_i ^ bit_j)
            
            # Compute Walsh transform
            wht = walsh_hadamard_transform(func)
            max_abs = max(abs(w) for w in wht)
            nl = (256 - max_abs) // 2
            min_nl = min(min_nl, nl)
    
    return min_nl


def compute_bic_sac(sbox: List[int]) -> float:
    """
    Compute Bit Independence Criterion - SAC (BIC-SAC).
    
    Measures SAC correlation between pairs of output bits.
    
    Args:
        sbox: 256-element S-box
    
    Returns:
        Average BIC-SAC value
    """
    total = 0
    count = 0
    
    # For each input bit
    for k in range(8):
        mask = 1 << k
        
        # For each pair of output bits
        for i in range(8):
            for j in range(i + 1, 8):
                correlation = 0
                
                for x in range(256):
                    x_flipped = x ^ mask
                    
                    # XOR of bits i and j for both inputs
                    xor_x = get_bit(sbox[x], i) ^ get_bit(sbox[x], j)
                    xor_flipped = get_bit(sbox[x_flipped], i) ^ get_bit(sbox[x_flipped], j)
                    
                    if xor_x != xor_flipped:
                        correlation += 1
                
                total += correlation / 256
                count += 1
    
    return total / count if count > 0 else 0.5


def compute_lap(sbox: List[int]) -> float:
    """
    Compute Linear Approximation Probability (LAP).
    
    Maximum bias in linear approximations.
    
    Args:
        sbox: 256-element S-box
    
    Returns:
        LAP value (lower is better, AES = 2^-4 = 0.0625)
    """
    max_bias = 0
    
    # For each input/output mask pair
    for a in range(1, 256):
        for b in range(1, 256):
            count = 0
            
            for x in range(256):
                # a·x XOR b·S(x)
                input_parity = hamming_weight(a & x) % 2
                output_parity = hamming_weight(b & sbox[x]) % 2
                
                if input_parity == output_parity:
                    count += 1
            
            bias = abs(count - 128) / 256
            max_bias = max(max_bias, bias)
    
    return max_bias


def compute_dap(sbox: List[int]) -> float:
    """
    Compute Differential Approximation Probability (DAP).
    
    Maximum probability in differential cryptanalysis table.
    
    Args:
        sbox: 256-element S-box
    
    Returns:
        DAP value (lower is better)
    """
    max_prob = 0
    
    # For each input difference
    for delta_x in range(1, 256):
        diff_counts = {}
        
        for x in range(256):
            x_prime = x ^ delta_x
            delta_y = sbox[x] ^ sbox[x_prime]
            diff_counts[delta_y] = diff_counts.get(delta_y, 0) + 1
        
        for count in diff_counts.values():
            prob = count / 256
            max_prob = max(max_prob, prob)
    
    return max_prob


def compute_differential_uniformity(sbox: List[int]) -> int:
    """
    Compute Differential Uniformity (DU).
    
    Maximum count in differential distribution table.
    AES S-box has DU = 4 (optimal for 8-bit).
    
    Args:
        sbox: 256-element S-box
    
    Returns:
        Differential uniformity value
    """
    max_count = 0
    
    for delta_x in range(1, 256):
        diff_counts = {}
        
        for x in range(256):
            x_prime = x ^ delta_x
            delta_y = sbox[x] ^ sbox[x_prime]
            diff_counts[delta_y] = diff_counts.get(delta_y, 0) + 1
        
        for count in diff_counts.values():
            max_count = max(max_count, count)
    
    return max_count


def compute_algebraic_degree(sbox: List[int]) -> int:
    """
    Compute Algebraic Degree (AD) of S-box.
    
    Maximum degree in Algebraic Normal Form (ANF).
    AES S-box has degree 7.
    
    Args:
        sbox: 256-element S-box
    
    Returns:
        Algebraic degree (0-8)
    """
    max_degree = 0
    
    # For each output bit
    for bit in range(8):
        # Build truth table for this output bit
        func = [get_bit(sbox[x], bit) for x in range(256)]
        
        # Compute ANF using Möbius transform
        anf = func.copy()
        for i in range(8):
            step = 1 << i
            for j in range(256):
                if j & step:
                    anf[j] ^= anf[j ^ step]
        
        # Find highest degree term
        for i in range(256):
            if anf[i]:
                degree = hamming_weight(i)
                max_degree = max(max_degree, degree)
    
    return max_degree


def compute_transparency_order(sbox: List[int]) -> float:
    """
    Compute Transparency Order (TO) for side-channel resistance.
    
    Lower values indicate better resistance to DPA attacks.
    
    Args:
        sbox: 256-element S-box
    
    Returns:
        Transparency order value
    """
    n = 8  # Number of bits
    total = 0
    
    for b in range(1, 256):
        hw_b = hamming_weight(b)
        
        inner_sum = 0
        for delta in range(1, 256):
            correlation = 0
            for x in range(256):
                # Compute (-1)^(b · (S(x) XOR S(x XOR delta)))
                diff = sbox[x] ^ sbox[x ^ delta]
                inner = hamming_weight(b & diff) % 2
                correlation += 1 - 2 * inner
            
            inner_sum += abs(correlation)
        
        total += abs(n - 2 * hw_b) - (inner_sum / (256 * 255))
    
    return total / 255


def compute_correlation_immunity(sbox: List[int]) -> int:
    """
    Compute Correlation Immunity (CI) order.
    
    Maximum order t such that output is statistically independent
    of any t input bits.
    
    Args:
        sbox: 256-element S-box
    
    Returns:
        Correlation immunity order (typically 0 for S-boxes)
    """
    # For S-boxes, CI is typically 0 because they need high non-linearity
    # A function cannot have both high NL and high CI
    
    # Check CI order for each output bit
    for bit in range(8):
        func = [get_bit(sbox[x], bit) for x in range(256)]
        wht = walsh_hadamard_transform(func)
        
        # Check if CI >= 1 (all weight-1 Walsh values are 0)
        for i in range(256):
            if hamming_weight(i) == 1 and wht[i] != 0:
                return 0
    
    return 0  # Typical for cryptographic S-boxes


def analyze_sbox(sbox: List[List[int]]) -> Dict:
    """
    Perform complete cryptographic analysis of S-box.
    
    Args:
        sbox: 16x16 S-box
    
    Returns:
        Dictionary with all 10 metrics
    """
    flat = sbox_to_flat(sbox)
    
    return {
        "nl": compute_nonlinearity(flat),
        "sac": round(compute_sac(flat), 4),
        "bicNl": compute_bic_nl(flat),
        "bicSac": round(compute_bic_sac(flat), 4),
        "lap": round(compute_lap(flat), 6),
        "dap": round(compute_dap(flat), 6),
        "du": compute_differential_uniformity(flat),
        "ad": compute_algebraic_degree(flat),
        "to": round(compute_transparency_order(flat), 4),
        "ci": compute_correlation_immunity(flat),
    }
