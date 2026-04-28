import { apiClient } from './apiClient';
import type { TestData, TestSubmitRequest, TestSubmitResponse } from '../types/domain';

export function getTestById(testId: number): Promise<TestData> {
  return apiClient<TestData>(`/tests/${testId}`);
}

export function submitTest(testId: number, payload: TestSubmitRequest): Promise<TestSubmitResponse> {
  return apiClient<TestSubmitResponse>(`/tests/${testId}/submit`, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}
