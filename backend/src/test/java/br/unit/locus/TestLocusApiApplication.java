package br.unit.locus;

import org.springframework.boot.SpringApplication;

public class TestLocusApiApplication {

	public static void main(String[] args) {
		SpringApplication.from(LocusApiApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}
