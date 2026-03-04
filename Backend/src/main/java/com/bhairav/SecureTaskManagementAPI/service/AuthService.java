package com.bhairav.SecureTaskManagementAPI.service;

import com.bhairav.SecureTaskManagementAPI.dto.LoginRequest;
import com.bhairav.SecureTaskManagementAPI.dto.RegisterRequest;
import com.bhairav.SecureTaskManagementAPI.entity.User;
import com.bhairav.SecureTaskManagementAPI.repository.UserRepository;
import com.bhairav.SecureTaskManagementAPI.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public String register(RegisterRequest request) {
        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(User.Role.ROLE_USER)
                .build();
        userRepository.save(user);
        return "Bearer " + jwtUtil.generateToken(user.getEmail());
    }

    public String registerAdmin(RegisterRequest request) {
        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(User.Role.ROLE_ADMIN)
                .build();
        userRepository.save(user);
        return jwtUtil.generateToken(user.getEmail());
    }

    public String login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword()))
            throw new RuntimeException("Invalid credentials");
        return "Bearer " + jwtUtil.generateToken(user.getEmail());
    }
}
