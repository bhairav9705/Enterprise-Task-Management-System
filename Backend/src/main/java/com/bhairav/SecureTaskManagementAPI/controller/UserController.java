package com.bhairav.SecureTaskManagementAPI.controller;

import com.bhairav.SecureTaskManagementAPI.dto.UserRequest;
import com.bhairav.SecureTaskManagementAPI.entity.User;
import com.bhairav.SecureTaskManagementAPI.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Slf4j
public class UserController {

    private final UserService userService;

    @GetMapping("/get")
    ResponseEntity<List<User>> getAllUsers() {
        return new ResponseEntity<>(userService.getAllUsers(), HttpStatus.OK);
    }

    @GetMapping("/get/{id}")
    ResponseEntity<User> getUserById(@PathVariable Long id) {
        return new ResponseEntity<>(userService.getUserById(id), HttpStatus.OK);
    }

    @PutMapping("/{id}")
    ResponseEntity<User> updateUser(@PathVariable Long id, @Valid @RequestBody UserRequest userRequest) {
        return new ResponseEntity<>(userService.updateUser(id, userRequest), HttpStatus.OK);
    }

    @PutMapping("/{id}/deactivate")
    ResponseEntity<?> deactivateUser(@PathVariable Long id) {
        userService.deactivateUser(id);
        return new ResponseEntity<>("User deactivated successfully", HttpStatus.OK);
    }

    @PutMapping("/{id}/activate")
    ResponseEntity<?> activateUser(@PathVariable Long id) {
        userService.activateUser(id);
        return new ResponseEntity<>("User activated successfully", HttpStatus.OK);
    }
}
