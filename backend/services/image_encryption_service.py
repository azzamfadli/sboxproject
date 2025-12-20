"""
Image Encryption Service

Encrypts and decrypts images using AES-128 with custom S-boxes.
Uses ECB mode for simplicity in research context (each block encrypted independently).
"""

import numpy as np
from PIL import Image
import io
from typing import Tuple
import sys
from pathlib import Path

# Setup import path
_services_dir = Path(__file__).parent
_backend_dir = _services_dir.parent
if str(_backend_dir) not in sys.path:
    sys.path.insert(0, str(_backend_dir))

from core.aes import aes_encrypt_block, aes_decrypt_block
from core.affine import construct_sbox, construct_inverse_sbox
from services.matrix_service import matrix_service


class ImageEncryptionService:
    """Service for encrypting/decrypting images with custom S-boxes."""
    
    def __init__(self):
        self._sbox_cache = {}
        self._inv_sbox_cache = {}
    
    def _get_sbox(self, sbox_id: str) -> list:
        """Get S-box by ID, with caching."""
        if sbox_id not in self._sbox_cache:
            matrix_data = matrix_service.get_by_id(sbox_id)
            if not matrix_data:
                raise ValueError(f"S-box '{sbox_id}' not found")
            
            constant = 0x63 if sbox_id == 'KAES' else 0x00
            sbox = construct_sbox(matrix_data['matrix'], constant)
            self._sbox_cache[sbox_id] = sbox
        
        return self._sbox_cache[sbox_id]
    
    def _get_inverse_sbox(self, sbox_id: str) -> list:
        """Get inverse S-box by ID, with caching."""
        if sbox_id not in self._inv_sbox_cache:
            matrix_data = matrix_service.get_by_id(sbox_id)
            if not matrix_data:
                raise ValueError(f"S-box '{sbox_id}' not found")
            
            constant = 0x63 if sbox_id == 'KAES' else 0x00
            inv_sbox = construct_inverse_sbox(matrix_data['matrix'], constant)
            self._inv_sbox_cache[sbox_id] = inv_sbox
        
        return self._inv_sbox_cache[sbox_id]
    
    def _prepare_key(self, key: str) -> bytes:
        """Prepare key to be exactly 16 bytes."""
        key_bytes = key.encode('utf-8')
        if len(key_bytes) < 16:
            key_bytes = key_bytes + b'\x00' * (16 - len(key_bytes))
        return key_bytes[:16]
    
    def encrypt_image(self, image_data: bytes, key: str, sbox_id: str) -> bytes:
        """
        Encrypt an image using AES with custom S-box.
        
        Args:
            image_data: Raw image bytes (PNG/BMP/JPEG)
            key: Encryption key
            sbox_id: S-box identifier
            
        Returns:
            Encrypted image as PNG bytes
        """
        # Load image
        img = Image.open(io.BytesIO(image_data))
        img = img.convert('RGB')
        
        # Get pixel data as numpy array
        pixels = np.array(img, dtype=np.uint8)
        height, width, channels = pixels.shape
        
        # Flatten to bytes
        flat_data = pixels.flatten().tobytes()
        
        # Pad to multiple of 16 bytes
        padding_len = (16 - len(flat_data) % 16) % 16
        if padding_len == 0:
            padding_len = 16
        padded_data = flat_data + bytes([padding_len] * padding_len)
        
        # Get S-box and prepare key
        sbox = self._get_sbox(sbox_id)
        key_bytes = self._prepare_key(key)
        
        # Encrypt block by block (ECB mode)
        encrypted_blocks = []
        for i in range(0, len(padded_data), 16):
            block = padded_data[i:i+16]
            encrypted_block = aes_encrypt_block(block, key_bytes, sbox)
            encrypted_blocks.append(encrypted_block)
        
        encrypted_data = b''.join(encrypted_blocks)
        
        # Reshape back to image dimensions (may have extra data from padding)
        total_pixels = width * height * channels
        encrypted_pixels = np.frombuffer(encrypted_data[:total_pixels], dtype=np.uint8)
        encrypted_pixels = encrypted_pixels.reshape((height, width, channels))
        
        # Save as PNG
        encrypted_img = Image.fromarray(encrypted_pixels, 'RGB')
        output = io.BytesIO()
        encrypted_img.save(output, format='PNG')
        
        return output.getvalue()
    
    def decrypt_image(self, image_data: bytes, key: str, sbox_id: str) -> bytes:
        """
        Decrypt an image using AES with custom S-box.
        
        Args:
            image_data: Encrypted image bytes
            key: Decryption key (must be same as encryption)
            sbox_id: S-box identifier (must be same as encryption)
            
        Returns:
            Decrypted image as PNG bytes
        """
        # Load encrypted image
        img = Image.open(io.BytesIO(image_data))
        img = img.convert('RGB')
        
        # Get pixel data
        pixels = np.array(img, dtype=np.uint8)
        height, width, channels = pixels.shape
        
        # Flatten to bytes
        flat_data = pixels.flatten().tobytes()
        
        # Pad to multiple of 16 if needed
        padding_len = (16 - len(flat_data) % 16) % 16
        if padding_len > 0:
            flat_data = flat_data + bytes([0] * padding_len)
        
        # Get S-box and prepare key
        sbox = self._get_sbox(sbox_id)
        key_bytes = self._prepare_key(key)
        
        # Decrypt block by block
        decrypted_blocks = []
        for i in range(0, len(flat_data), 16):
            block = flat_data[i:i+16]
            decrypted_block = aes_decrypt_block(block, key_bytes, sbox)
            decrypted_blocks.append(decrypted_block)
        
        decrypted_data = b''.join(decrypted_blocks)
        
        # Reshape back to image
        total_pixels = width * height * channels
        decrypted_pixels = np.frombuffer(decrypted_data[:total_pixels], dtype=np.uint8)
        decrypted_pixels = decrypted_pixels.reshape((height, width, channels))
        
        # Save as PNG
        decrypted_img = Image.fromarray(decrypted_pixels, 'RGB')
        output = io.BytesIO()
        decrypted_img.save(output, format='PNG')
        
        return output.getvalue()


# Global service instance
image_encryption_service = ImageEncryptionService()
