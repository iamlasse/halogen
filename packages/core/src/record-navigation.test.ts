import { describe, expect, it } from 'vitest';
import { listOf, withList, withParameter } from './record-navigation';

describe('listOf', () => {
    it('reads the list that the page was opened from', () => {
        expect(listOf('/admin/posts/1?list=/admin/posts%3Fpage%3D2')).toBe('/admin/posts?page=2');
    });

    it('answers none for a page opened from elsewhere', () => {
        expect(listOf('/admin/posts/1')).toBeUndefined();
    });
});

describe('withList', () => {
    it('carries the list to the record pages alone', () => {
        expect(withList('/admin/posts/1/edit', '/admin/posts/1', '/admin/posts')).toBe(
            '/admin/posts/1/edit?list=%2Fadmin%2Fposts',
        );
        expect(withList('/admin/posts/1', '/admin/posts/1', '/admin/posts')).toBe(
            '/admin/posts/1?list=%2Fadmin%2Fposts',
        );
    });

    it('leaves a page off the record alone', () => {
        expect(withList('/admin/users/1', '/admin/posts/1', '/admin/posts')).toBe('/admin/users/1');
    });

    it('leaves an address with a query of its own alone', () => {
        expect(withList('/admin/posts/1?signature=abc', '/admin/posts/1', '/admin/posts')).toBe(
            '/admin/posts/1?signature=abc',
        );
    });

    it('leaves the address alone without a list', () => {
        expect(withList('/admin/posts/1', '/admin/posts/1', undefined)).toBe('/admin/posts/1');
    });
});

describe('withParameter', () => {
    it('joins a parameter beside the ones the address has', () => {
        expect(withParameter('/admin/posts/1', 'tab=meta')).toBe('/admin/posts/1?tab=meta');
        expect(withParameter('/admin/posts/1?list=/admin/posts', 'tab=meta')).toBe(
            '/admin/posts/1?list=/admin/posts&tab=meta',
        );
    });
});
