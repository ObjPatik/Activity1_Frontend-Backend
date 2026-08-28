package edu.cit.verano.Activity1.controller;

import edu.cit.verano.Activity1.config.JwtUtil;
import edu.cit.verano.Activity1.dto.AuthRequest;
import edu.cit.verano.Activity1.dto.AuthResponse;
import edu.cit.verano.Activity1.model.User;
import edu.cit.verano.Activity1.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    // 1. /api/register
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody User user) {
        if (user.getEmail() == null || user.getEmail().trim().isEmpty() ||
            user.getPassword() == null || user.getPassword().trim().isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Email and password are required!");
        }

        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Email is already registered!");
        }

        // Hash the password with BCrypt
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        User savedUser = userRepository.save(user);

        return ResponseEntity.status(HttpStatus.CREATED).body(savedUser);
    }

    // 2. /api/login
    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody AuthRequest authRequest) {
        if (authRequest.getEmail() == null || authRequest.getPassword() == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Email and password are required!");
        }

        Optional<User> userOptional = userRepository.findByEmail(authRequest.getEmail());
        if (userOptional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid email or password!");
        }

        User user = userOptional.get();
        boolean passwordMatches = false;

        // Check with BCrypt
        if (passwordEncoder.matches(authRequest.getPassword(), user.getPassword())) {
            passwordMatches = true;
        } else if (authRequest.getPassword().equals(user.getPassword())) {
            // Backwards compatibility for previously unhashed passwords - migrate to BCrypt
            user.setPassword(passwordEncoder.encode(authRequest.getPassword()));
            userRepository.save(user);
            passwordMatches = true;
        }

        if (!passwordMatches) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid email or password!");
        }

        // Generate JWT Token
        String token = jwtUtil.generateToken(user.getEmail());

        AuthResponse authResponse = new AuthResponse(token, user.getId(), user.getName(), user.getEmail());
        return ResponseEntity.ok(authResponse);
    }

    // 3. /api/user/{id}
    @GetMapping("/user/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id) {
        Optional<User> user = userRepository.findById(id);
        if (user.isPresent()) {
            return ResponseEntity.ok(user.get());
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found!");
    }
}