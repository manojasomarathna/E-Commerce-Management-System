package com.manoja.ecommerce;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class EcommerceManagementSystemApplication {

    public static void main(String[] args) {
        SpringApplication.run(EcommerceManagementSystemApplication.class, args);
    }

}
