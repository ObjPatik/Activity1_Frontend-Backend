package edu.cit.verano.Activity1.controller;

import edu.cit.verano.Activity1.model.User;
import edu.cit.verano.Activity1.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // 1. /api/register
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody User user) {
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Email is already registered!");
        }
        User savedUser = userRepository.save(user);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedUser);
    }

    // 2. /api/login
    // 2. /api/login
@PostMapping("/login")
public ResponseEntity<?> loginUser(@RequestBody User user) {
    Optional<User> existingUser = userRepository.findByEmail(user.getEmail());
    
    if (existingUser.isPresent() && 
        existingUser.get().getPassword() != null && 
        existingUser.get().getPassword().equals(user.getPassword())) {
        return ResponseEntity.ok("Login successful!");
    }
    return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid email or password!");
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