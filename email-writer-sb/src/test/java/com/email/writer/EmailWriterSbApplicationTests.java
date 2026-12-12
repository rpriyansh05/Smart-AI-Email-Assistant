package com.email.writer;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = "gemini.api.key=")
class EmailWriterSbApplicationTests {

	@Autowired
	private MockMvc mockMvc;

	@Test
	void contextLoads() {
	}

	@Test
	void healthEndpointReturnsUp() throws Exception {
		mockMvc.perform(get("/health"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.status").value("UP"));
	}

	@Test
	void blankEmailReturnsBadRequest() throws Exception {
		mockMvc.perform(post("/api/email/generate")
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"emailContent\":\"\",\"tone\":\"Professional\"}"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.error").value("Email content is required."));
	}

	@Test
	void missingApiKeyReturnsMeaningfulServiceUnavailable() throws Exception {
		mockMvc.perform(post("/api/email/generate")
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"emailContent\":\"Please confirm the meeting.\",\"tone\":\"Professional\"}"))
				.andExpect(status().isServiceUnavailable())
				.andExpect(jsonPath("$.error").exists());
	}

	@Test
	void streamingEndpointRejectsBlankEmailBeforeStartingStream() throws Exception {
		mockMvc.perform(post("/api/email/generate/stream")
						.contentType(MediaType.APPLICATION_JSON)
						.accept(MediaType.TEXT_EVENT_STREAM)
						.content("{\"emailContent\":\"\",\"tone\":\"Professional\"}"))
				.andExpect(status().isBadRequest())
				.andExpect(content().contentTypeCompatibleWith(MediaType.TEXT_EVENT_STREAM));
	}

	@Test
	void streamingEndpointRejectsMissingApiKeyBeforeStartingStream() throws Exception {
		mockMvc.perform(post("/api/email/generate/stream")
						.contentType(MediaType.APPLICATION_JSON)
						.accept(MediaType.TEXT_EVENT_STREAM)
						.content("{\"emailContent\":\"Please confirm the meeting.\",\"tone\":\"Professional\"}"))
				.andExpect(status().isServiceUnavailable())
				.andExpect(content().contentTypeCompatibleWith(MediaType.TEXT_EVENT_STREAM));
	}
}
